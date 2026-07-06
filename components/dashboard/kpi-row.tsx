import { KpiCard } from "./kpi-card";
import { computeDelta } from "@/lib/dashboard/constants";
import { formatCurrency } from "@/lib/transactions/format";
import type { DashboardKpis } from "@/lib/dashboard/queries";

export function KpiRow({
  kpis,
  currency,
}: {
  kpis: DashboardKpis;
  currency: string;
}) {
  const revenueDelta = computeDelta(kpis.revenue.current, kpis.revenue.previous);
  const expensesDelta = computeDelta(kpis.expenses.current, kpis.expenses.previous);
  const netDelta = computeDelta(kpis.netProfit.current, kpis.netProfit.previous);
  const marginDelta = computeDelta(kpis.margin.current, kpis.margin.previous);

  const revenueSparkline = kpis.dailySeries.map((d) => d.income);
  const expensesSparkline = kpis.dailySeries.map((d) => d.expense);
  const netSparkline = kpis.dailySeries.map((d) => d.income - d.expense);
  const marginSparkline = kpis.dailySeries.map((d) =>
    d.income > 0 ? ((d.income - d.expense) / d.income) * 100 : 0
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="Revenue"
        value={formatCurrency(kpis.revenue.current, currency)}
        delta={revenueDelta}
        sparkline={revenueSparkline}
      />
      <KpiCard
        label="Expenses"
        value={formatCurrency(kpis.expenses.current, currency)}
        delta={expensesDelta}
        sparkline={expensesSparkline}
      />
      <KpiCard
        label="Net profit"
        value={formatCurrency(kpis.netProfit.current, currency)}
        delta={netDelta}
        sparkline={netSparkline}
      />
      <KpiCard
        label="Profit margin"
        value={`${kpis.margin.current.toFixed(1)}%`}
        delta={marginDelta}
        sparkline={marginSparkline}
      />
    </div>
  );
}
