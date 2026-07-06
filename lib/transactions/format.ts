import { isToday, isYesterday, parseISO } from "date-fns";

export function formatCurrency(amount: string | number, currency = "PHP") {
  const value = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    currencyDisplay: "symbol",
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatSignedCurrency(
  amount: string | number,
  kind: "income" | "expense",
  currency = "PHP"
) {
  const formatted = formatCurrency(amount, currency);
  return kind === "expense" ? `-${formatted}` : `+${formatted}`;
}

/** Renders an ISO date (yyyy-MM-dd) as an absolute date, e.g. "Jul 6, 2026". */
export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parseISO(isoDate));
}

/** Renders an ISO date (yyyy-MM-dd) as a friendly group label. */
export function formatGroupLabel(isoDate: string) {
  const date = parseISO(isoDate);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  }).format(date);
}
