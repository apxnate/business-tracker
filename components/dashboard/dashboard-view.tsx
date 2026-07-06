"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { PageHeader } from "@/components/page-header";
import { RangeSelector } from "./range-selector";
import { KpiRow } from "./kpi-row";
import { RevenueExpensesChart } from "./revenue-expenses-chart";
import { CashflowChart } from "./cashflow-chart";
import { CategoryDonutChart } from "./category-donut-chart";
import { TopIncomeCategoriesList } from "./top-income-categories-list";
import { TopProductsTable } from "./top-products-table";
import { TopCustomersList } from "./top-customers-list";
import { AlertsPanel } from "./alerts-panel";
import { LatestInsightCard } from "@/components/insights/latest-insight-card";
import { fetchDashboardData } from "@/lib/dashboard/actions";
import {
  DEFAULT_DASHBOARD_FILTERS,
  resolveDashboardRange,
  type DashboardFilters,
} from "@/lib/dashboard/constants";
import type { DashboardAlerts, DashboardData } from "@/lib/dashboard/queries";
import type { InsightRecord } from "@/lib/insights/queries";

export function DashboardView({
  initialData,
  initialAlerts,
  latestInsight,
  currency,
}: {
  initialData: DashboardData;
  initialAlerts: DashboardAlerts;
  latestInsight: InsightRecord | null;
  currency: string;
}) {
  const [filters, setFilters] = useState<DashboardFilters>(
    DEFAULT_DASHBOARD_FILTERS
  );
  const [data, setData] = useState<DashboardData>(initialData);
  const [isPending, startTransition] = useTransition();

  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    startTransition(async () => {
      const next = await fetchDashboardData(filters);
      setData(next);
    });
  }, [filters]);

  const { from, to } = resolveDashboardRange(filters);

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="flex flex-col gap-6 px-4 py-6 md:px-6">
        <RangeSelector filters={filters} onChange={setFilters} />

        <div
          className={
            isPending
              ? "flex flex-col gap-6 opacity-60 transition-opacity"
              : "flex flex-col gap-6 transition-opacity"
          }
        >
          <KpiRow kpis={data.kpis} currency={currency} />

          <RevenueExpensesChart
            dailySeries={data.kpis.dailySeries}
            from={from}
            to={to}
            currency={currency}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <CategoryDonutChart
              categories={data.categoryBreakdown.expenseByCategory}
              currency={currency}
            />
            <TopIncomeCategoriesList
              categories={data.categoryBreakdown.topIncomeCategories}
              currency={currency}
            />
          </div>

          <TopProductsTable products={data.topProducts} currency={currency} />

          <TopCustomersList customers={data.topCustomers} currency={currency} />

          <CashflowChart
            dailySeries={data.kpis.dailySeries}
            from={from}
            to={to}
            currency={currency}
          />

          <LatestInsightCard insight={latestInsight} />

          <AlertsPanel alerts={initialAlerts} currency={currency} />
        </div>
      </div>
    </>
  );
}
