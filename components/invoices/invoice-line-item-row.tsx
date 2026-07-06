"use client";

import type { UseFormReturn } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/transactions/format";
import type { InvoiceFormValues } from "@/lib/invoices/schema";

export function InvoiceLineItemRow({
  form,
  index,
  products,
  onRemove,
  canRemove,
  currency,
}: {
  form: UseFormReturn<InvoiceFormValues>;
  index: number;
  products: { id: string; name: string; price: string }[];
  onRemove: () => void;
  canRemove: boolean;
  currency: string;
}) {
  const quantity = form.watch(`items.${index}.quantity`);
  const unitPrice = form.watch(`items.${index}.unitPrice`);
  const productId = form.watch(`items.${index}.productId`);
  const lineTotal = (parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0);

  const itemErrors = form.formState.errors.items?.[index];

  function handleProductChange(value: string) {
    if (value === "none") {
      form.setValue(`items.${index}.productId`, null);
      return;
    }
    const product = products.find((p) => p.id === value);
    form.setValue(`items.${index}.productId`, value);
    if (product) {
      form.setValue(`items.${index}.unitPrice`, product.price, {
        shouldValidate: true,
      });
      const currentDescription = form.getValues(`items.${index}.description`);
      if (!currentDescription) {
        form.setValue(`items.${index}.description`, product.name);
      }
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-md border p-3">
      <div className="flex items-center justify-between gap-2">
        <Select value={productId ?? "none"} onValueChange={handleProductChange}>
          <SelectTrigger className="h-11 w-48 md:h-9">
            <SelectValue placeholder="No product" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No product</SelectItem>
            {products.map((product) => (
              <SelectItem key={product.id} value={product.id}>
                {product.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground"
          onClick={onRemove}
          disabled={!canRemove}
          aria-label="Remove line item"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      <Input
        placeholder="Description"
        className="h-11 md:h-9"
        {...form.register(`items.${index}.description`)}
      />
      {itemErrors?.description && (
        <p className="text-xs text-destructive">
          {itemErrors.description.message}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Input
            inputMode="decimal"
            placeholder="Qty"
            className="h-11 md:h-9"
            {...form.register(`items.${index}.quantity`)}
          />
          {itemErrors?.quantity && (
            <p className="text-xs text-destructive">
              {itemErrors.quantity.message}
            </p>
          )}
        </div>
        <div>
          <Input
            inputMode="decimal"
            placeholder="Unit price"
            className="h-11 md:h-9"
            {...form.register(`items.${index}.unitPrice`)}
          />
          {itemErrors?.unitPrice && (
            <p className="text-xs text-destructive">
              {itemErrors.unitPrice.message}
            </p>
          )}
        </div>
      </div>

      <p className="text-right text-sm text-muted-foreground">
        Line total:{" "}
        <span className="font-medium text-foreground">
          {formatCurrency(lineTotal, currency)}
        </span>
      </p>
    </div>
  );
}
