import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";
import type { DailyPoint } from "./constants";

export function formatCompactCurrency(value: number, currency = "PHP"): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatAxisLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
  }).format(parseISO(isoDate));
}

/** Fills every date in [from, to] so charts never render gaps for zero-activity days. */
export function fillDateRange(
  points: DailyPoint[],
  from: string,
  to: string
): DailyPoint[] {
  const byDate = new Map(points.map((p) => [p.date, p]));
  const result: DailyPoint[] = [];
  let current = parseISO(from);
  const end = parseISO(to);

  while (current <= end) {
    const key = format(current, "yyyy-MM-dd");
    result.push(byDate.get(key) ?? { date: key, income: 0, expense: 0 });
    current = addDays(current, 1);
  }

  return result;
}

export function pickGranularity(from: string, to: string): "day" | "week" {
  const days = differenceInCalendarDays(parseISO(to), parseISO(from)) + 1;
  return days > 45 ? "week" : "day";
}

/** Aggregates a daily series into weekly buckets (Monday-start) for readability on long ranges. */
export function bucketSeries(
  daily: DailyPoint[],
  granularity: "day" | "week"
): DailyPoint[] {
  if (granularity === "day") return daily;

  const buckets = new Map<string, DailyPoint>();
  for (const point of daily) {
    const weekStart = format(
      startOfWeek(parseISO(point.date), { weekStartsOn: 1 }),
      "yyyy-MM-dd"
    );
    const existing = buckets.get(weekStart) ?? {
      date: weekStart,
      income: 0,
      expense: 0,
    };
    existing.income += point.income;
    existing.expense += point.expense;
    buckets.set(weekStart, existing);
  }

  return Array.from(buckets.values()).sort((a, b) =>
    a.date < b.date ? -1 : 1
  );
}
