"use client";

import { AlertTriangle, Minus, Pencil, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { computeMargin } from "@/lib/inventory/constants";
import { formatCurrency } from "@/lib/transactions/format";
import type { Product } from "@/lib/db/schema";

export function ProductRow({
  product,
  currency,
  onEdit,
  onAdjust,
}: {
  product: Product;
  currency: string;
  onEdit: (product: Product) => void;
  onAdjust: (product: Product, direction: "add" | "subtract") => void;
}) {
  const isLowStock = product.stock <= product.lowStockThreshold;
  const margin = computeMargin(
    parseFloat(product.price),
    parseFloat(product.cost)
  );

  return (
    <div className="flex flex-col gap-2 px-4 py-3 md:px-6">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {product.sku}
          </p>
        </div>
        {isLowStock && (
          <Badge variant="destructive" className="shrink-0 gap-1">
            <AlertTriangle className="size-3" />
            Low stock
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span>
          Stock: <span className="font-medium text-foreground">{product.stock}</span>
        </span>
        <span>
          Price:{" "}
          <span className="font-medium text-foreground">
            {formatCurrency(product.price, currency)}
          </span>
        </span>
        <span>
          Cost:{" "}
          <span className="font-medium text-foreground">
            {formatCurrency(product.cost, currency)}
          </span>
        </span>
        <span>
          Margin:{" "}
          <span className="font-medium text-foreground">
            {margin === null ? "—" : `${margin.toFixed(1)}%`}
          </span>
        </span>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-11 md:h-9"
          aria-label="Edit product"
          onClick={() => onEdit(product)}
        >
          <Pencil className="size-4" />
          <span className="hidden md:inline">Edit</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-11 md:h-9"
          aria-label="Add stock"
          onClick={() => onAdjust(product, "add")}
        >
          <Plus className="size-4" />
          <span className="hidden md:inline">Stock</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-11 md:h-9"
          aria-label="Subtract stock"
          onClick={() => onAdjust(product, "subtract")}
        >
          <Minus className="size-4" />
          <span className="hidden md:inline">Stock</span>
        </Button>
      </div>
    </div>
  );
}
