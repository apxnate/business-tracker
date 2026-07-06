"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DASHBOARD_RANGE_LABELS,
  type DashboardFilters,
  type DashboardRangeOption,
} from "@/lib/dashboard/constants";

export function RangeSelector({
  filters,
  onChange,
}: {
  filters: DashboardFilters;
  onChange: (filters: DashboardFilters) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={filters.range}
        onValueChange={(v) => onChange({ ...filters, range: v as DashboardRangeOption })}
      >
        <SelectTrigger className="h-11 w-full sm:w-48 md:h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(DASHBOARD_RANGE_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {filters.range === "custom" && (
        <div className="flex gap-2">
          <Input
            type="date"
            className="h-11 md:h-9"
            value={filters.from ?? ""}
            onChange={(e) => onChange({ ...filters, from: e.target.value })}
          />
          <Input
            type="date"
            className="h-11 md:h-9"
            value={filters.to ?? ""}
            onChange={(e) => onChange({ ...filters, to: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
