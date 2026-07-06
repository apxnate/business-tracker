import {
  differenceInCalendarDays,
  format,
  parseISO,
  startOfYear,
  subDays,
  subYears,
} from "date-fns";

export type DashboardRangeOption =
  | "today"
  | "7d"
  | "30d"
  | "90d"
  | "ytd"
  | "custom";

export type DashboardFilters = {
  range: DashboardRangeOption;
  from?: string;
  to?: string;
};

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilters = { range: "30d" };

export const DASHBOARD_RANGE_LABELS: Record<DashboardRangeOption, string> = {
  today: "Today",
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
  ytd: "Year to date",
  custom: "Custom",
};

export type DailyPoint = { date: string; income: number; expense: number };

const ISO = "yyyy-MM-dd";

export function resolveDashboardRange(
  filters: DashboardFilters
): { from: string; to: string } {
  const now = new Date();
  const today = format(now, ISO);

  switch (filters.range) {
    case "today":
      return { from: today, to: today };
    case "7d":
      return { from: format(subDays(now, 6), ISO), to: today };
    case "30d":
      return { from: format(subDays(now, 29), ISO), to: today };
    case "90d":
      return { from: format(subDays(now, 89), ISO), to: today };
    case "ytd":
      return { from: format(startOfYear(now), ISO), to: today };
    case "custom":
      return { from: filters.from || today, to: filters.to || today };
    default:
      return { from: today, to: today };
  }
}

/** The immediately preceding period of equal length, for delta comparisons. */
export function resolvePreviousRange(
  filters: DashboardFilters
): { from: string; to: string } {
  const { from, to } = resolveDashboardRange(filters);

  if (filters.range === "ytd") {
    return {
      from: format(subYears(parseISO(from), 1), ISO),
      to: format(subYears(parseISO(to), 1), ISO),
    };
  }

  const fromDate = parseISO(from);
  const toDate = parseISO(to);
  const lengthDays = differenceInCalendarDays(toDate, fromDate) + 1;
  const prevTo = subDays(fromDate, 1);
  const prevFrom = subDays(prevTo, lengthDays - 1);
  return { from: format(prevFrom, ISO), to: format(prevTo, ISO) };
}

/** Percentage change from previous to current. Null when previous is 0 (undefined). */
export function computeDelta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}
