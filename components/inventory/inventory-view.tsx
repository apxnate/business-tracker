"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductRow } from "./product-row";
import { ProductFormModal } from "./product-form-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import { adjustStock, createProduct, updateProduct } from "@/lib/inventory/actions";
import { computeMargin, SORT_LABELS, type SortOption } from "@/lib/inventory/constants";
import type { ProductFormValues, StockAdjustmentValues } from "@/lib/inventory/schema";
import type { Product } from "@/lib/db/schema";

export function InventoryView({
  initialProducts,
  currency,
}: {
  initialProducts: Product[];
  currency: string;
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("name");

  const [formState, setFormState] = useState<{
    mode: "closed" | "add" | "edit";
    product?: Product;
  }>({ mode: "closed" });
  const [adjustState, setAdjustState] = useState<{
    product: Product;
    direction: "add" | "subtract";
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.sku ?? "").toLowerCase().includes(q)
        )
      : products;

    const sorted = [...list];
    if (sort === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "stock") {
      sorted.sort((a, b) => a.stock - b.stock);
    } else {
      sorted.sort((a, b) => {
        const ma = computeMargin(parseFloat(a.price), parseFloat(a.cost));
        const mb = computeMargin(parseFloat(b.price), parseFloat(b.cost));
        return (ma ?? Infinity) - (mb ?? Infinity);
      });
    }
    return sorted;
  }, [products, search, sort]);

  function openAdd() {
    setFormState({ mode: "add" });
  }

  async function handleCreate(values: ProductFormValues) {
    try {
      const created = await createProduct(values);
      setProducts((prev) => [...prev, created]);
      toast.success("Product added.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't add product."
      );
      throw error;
    }
  }

  async function handleUpdate(id: string, values: ProductFormValues) {
    try {
      const updated = await updateProduct(id, values);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      toast.success("Product updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't update product."
      );
      throw error;
    }
  }

  async function handleAdjust(productId: string, values: StockAdjustmentValues) {
    try {
      const updated = await adjustStock(productId, values);
      setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
      toast.success("Stock updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't adjust stock."
      );
      throw error;
    }
  }

  return (
    <>
      <PageHeader title="Inventory" actionLabel="New Product" onAction={openAdd} />

      <div className="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center md:px-6">
        <Input
          placeholder="Search by name or SKU"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 flex-1 md:h-9"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
          <SelectTrigger className="h-11 w-full sm:w-56 md:h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="divide-y">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <p className="text-muted-foreground">
              {products.length === 0
                ? "No products yet. Add your first one to start tracking stock."
                : "No products match your search."}
            </p>
          </div>
        ) : (
          filtered.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              currency={currency}
              onEdit={(p) => setFormState({ mode: "edit", product: p })}
              onAdjust={(p, direction) => setAdjustState({ product: p, direction })}
            />
          ))
        )}
      </div>

      <Fab label="New Product" onAction={openAdd} />

      <ProductFormModal
        open={formState.mode !== "closed"}
        onOpenChange={(open) => !open && setFormState({ mode: "closed" })}
        title={formState.mode === "edit" ? "Edit product" : "Add product"}
        currentStock={formState.product?.stock}
        defaultValues={
          formState.product
            ? {
                name: formState.product.name,
                sku: formState.product.sku ?? "",
                price: formState.product.price,
                cost: formState.product.cost,
                stock: String(formState.product.stock),
                lowStockThreshold: String(formState.product.lowStockThreshold),
              }
            : undefined
        }
        onSubmit={(values) =>
          formState.mode === "edit" && formState.product
            ? handleUpdate(formState.product.id, values)
            : handleCreate(values)
        }
      />

      {adjustState && (
        <StockAdjustmentModal
          open={!!adjustState}
          onOpenChange={(open) => !open && setAdjustState(null)}
          productName={adjustState.product.name}
          direction={adjustState.direction}
          onSubmit={(values) => handleAdjust(adjustState.product.id, values)}
        />
      )}
    </>
  );
}
