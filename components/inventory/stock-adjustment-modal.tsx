"use client";

import { ResponsiveModal } from "@/components/responsive-modal";
import { StockAdjustmentForm } from "./stock-adjustment-form";
import type { StockAdjustmentValues } from "@/lib/inventory/schema";

export function StockAdjustmentModal({
  open,
  onOpenChange,
  productName,
  direction,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  direction: "add" | "subtract";
  onSubmit: (values: StockAdjustmentValues) => Promise<void>;
}) {
  async function handleSubmit(values: StockAdjustmentValues) {
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch {
      // Error already surfaced via toast by the caller; keep the modal open.
    }
  }

  return (
    <ResponsiveModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Adjust stock — ${productName}`}
    >
      <StockAdjustmentForm
        defaultDirection={direction}
        onSubmit={handleSubmit}
        onCancel={() => onOpenChange(false)}
      />
    </ResponsiveModal>
  );
}
