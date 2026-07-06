"use client";

import { ResponsiveModal } from "@/components/responsive-modal";
import { ProductForm } from "./product-form";
import type { ProductFormValues } from "@/lib/inventory/schema";

export function ProductFormModal({
  open,
  onOpenChange,
  title,
  currentStock,
  defaultValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  currentStock?: number;
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}) {
  async function handleSubmit(values: ProductFormValues) {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch {
      // Error already surfaced via toast by the caller; keep the modal open.
    }
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title={title}>
      <ProductForm
        currentStock={currentStock}
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveModal>
  );
}
