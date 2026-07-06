"use client";

import type { TooltipPayloadEntry } from "recharts";
import { formatCurrency } from "@/lib/transactions/format";

export function ChartTooltip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipPayloadEntry<number, string>>;
  label?: React.ReactNode;
  currency: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-sm shadow-md">
      {label != null && (
        <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className="h-0.5 w-3 shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="font-medium tabular-nums">
              {formatCurrency(
                typeof entry.value === "number" ? entry.value : 0,
                currency
              )}
            </span>
            <span className="text-muted-foreground">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
