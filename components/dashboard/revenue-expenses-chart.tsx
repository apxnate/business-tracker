"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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

export function RevenueExpensesChart({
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
    ...d,
    label: formatAxisLabel(d.date),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Revenue vs expenses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full md:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={2}>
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
              <Tooltip
                content={<ChartTooltip currency={currency} />}
                cursor={{ fill: "var(--accent)" }}
              />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
              <Bar
                dataKey="income"
                name="Revenue"
                fill="var(--chart-1)"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
              <Bar
                dataKey="expense"
                name="Expenses"
                fill="var(--chart-3)"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
