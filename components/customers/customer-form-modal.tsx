"use client";

import { ResponsiveModal } from "@/components/responsive-modal";
import { CustomerForm } from "./customer-form";
import type { CustomerFormValues } from "@/lib/customers/schema";

export function CustomerFormModal({
  open,
  onOpenChange,
  title,
  defaultValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  defaultValues?: Partial<CustomerFormValues>;
  onSubmit: (values: CustomerFormValues) => Promise<void>;
}) {
  async function handleSubmit(values: CustomerFormValues) {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch {
      // Error already surfaced via toast by the caller; keep the modal open.
    }
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange} title={title}>
      <CustomerForm
        defaultValues={defaultValues}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveModal>
  );
}
