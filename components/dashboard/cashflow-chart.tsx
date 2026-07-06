"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartTooltip } from "./chart-tooltip";
import { bucketSeries, formatAxisLabel, formatCompactCurrency, pickGranularity } from "@/lib/dashboard/format";
import type { DailyPoint } from "@/lib/dashboard/constants";

export function CashflowChart({
  dailySeries,
  from,
  to,
  currency,
}: {
  dailySeries: DailyPoint[];
  from: string;
  to: string;
  currency: string;
}) {
  const granularity = pickGranularity(from, to);
  const data = bucketSeries(dailySeries, granularity).map((d) => ({
    label: formatAxisLabel(d.date),
    net: d.income - d.expense,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Cash flow trend
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={56}
                tickFormatter={(v: number) => formatCompactCurrency(v, currency)}
              />
              <ReferenceLine y={0} stroke="var(--muted-foreground)" />
              <Tooltip
                content={<ChartTooltip currency={currency} />}
                cursor={{ stroke: "var(--muted-foreground)" }}
              />
              <Line
                type="monotone"
                dataKey="net"
                name="Net cash flow"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: "var(--background)", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
