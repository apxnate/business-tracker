import {
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export const PAGE_SIZE = 20;

export type KindFilter = "all" | "income" | "expense";
export type DateRangeOption = "today" | "week" | "month" | "custom";

export type TransactionFilters = {
  kind: KindFilter;
  range: DateRangeOption;
  from?: string;
  to?: string;
  categoryId: string | "all";
};

export const DEFAULT_FILTERS: TransactionFilters = {
  kind: "all",
  range: "month",
  categoryId: "all",
};

const ISO_DATE = "yyyy-MM-dd";

/** Resolves a filter's date range to concrete from/to ISO date strings. */
export function resolveDateRange(filters: TransactionFilters): {
  from?: string;
  to?: string;
} {
  const now = new Date();

  switch (filters.range) {
    case "today": {
      const today = format(now, ISO_DATE);
      return { from: today, to: today };
    }
    case "week":
      return {
        from: format(startOfWeek(now, { weekStartsOn: 1 }), ISO_DATE),
        to: format(endOfWeek(now, { weekStartsOn: 1 }), ISO_DATE),
      };
    case "month":
      return {
        from: format(startOfMonth(now), ISO_DATE),
        to: format(endOfMonth(now), ISO_DATE),
      };
    case "custom":
      return { from: filters.from, to: filters.to };
    default:
      return {};
  }
}
