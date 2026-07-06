export const INVOICE_STATUS_LABELS = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
} as const;

export const INVOICE_STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  paid: "default",
  sent: "secondary",
  overdue: "destructive",
  draft: "outline",
};

/** Computes subtotal/tax/total from line items and a tax percentage. */
export function computeInvoiceTotals(
  items: { quantity: string; unitPrice: string }[],
  taxPercent: string
): { subtotal: number; tax: number; total: number } {
  const subtotal = items.reduce((sum, item) => {
    const qty = parseFloat(item.quantity) || 0;
    const price = parseFloat(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);
  const tax = subtotal * ((parseFloat(taxPercent) || 0) / 100);
  return { subtotal, tax, total: subtotal + tax };
}
