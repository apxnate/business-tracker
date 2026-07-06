"use client";

import { ResponsiveModal } from "@/components/responsive-modal";
import { TransactionForm } from "./transaction-form";
import type { TransactionFormValues } from "@/lib/transactions/schema";
import type { Category } from "@/lib/db/schema";

export function TransactionFormModal({
  open,
  onOpenChange,
  title,
  categories,
  customers,
  products,
  defaultValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  categories: Category[];
  customers: { id: string; name: string }[];
  products: { id: string; name: string }[];
  defaultValues?: Partial<TransactionFormValues>;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
}) {
  async function handleSubmit(values: TransactionFormValues) {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch {
      // Error already surfaced via toast by the caller; keep the modal open.
    }
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title={title}>
      <TransactionForm
        categories={categories}
        customers={customers}
        products={products}
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveModal>
  );
}
