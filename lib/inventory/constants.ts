export const STOCK_MOVEMENT_REASON_LABELS = {
  purchase: "Purchase",
  sale: "Sale",
  damage: "Damage",
  correction: "Correction",
} as const;

export type SortOption = "name" | "stock" | "margin";

export const SORT_LABELS: Record<SortOption, string> = {
  name: "Name (A–Z)",
  stock: "Stock (low to high)",
  margin: "Margin (low to high)",
};

/** Margin as a percentage of price. Returns null when price is 0 (undefined). */
export function computeMargin(
  price: number,
  cost: number
): number | null {
  if (!Number.isFinite(price) || price <= 0) return null;
  return ((price - cost) / price) * 100;
}
