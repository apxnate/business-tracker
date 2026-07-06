"use client";

import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  delta,
  sparkline,
}: {
  label: string;
  value: string;
  delta: number | null;
  sparkline: number[];
}) {
  const data = sparkline.map((v, i) => ({ i, v }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-end justify-between gap-2">
          <p className="text-2xl font-semibold tabular-nums">{value}</p>
          <DeltaBadge delta={delta} />
        </div>
        <div className="h-10 w-full">
          {data.length >= 2 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="var(--chart-sparkline)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  if (delta === 0) {
    return (
      <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
        <ArrowRight className="size-3" />
        0%
      </span>
    );
  }
  const isUp = delta > 0;
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 text-xs font-medium",
        isUp ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"
      )}
    >
      {isUp ? (
        <ArrowUp className="size-3" />
      ) : (
        <ArrowDown className="size-3" />
      )}
      {Math.abs(delta).toFixed(1)}%
    </span>
  );
}
