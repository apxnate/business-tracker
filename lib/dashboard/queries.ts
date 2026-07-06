import "server-only";
import { unstable_cache } from "next/cache";
import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { db } from "@/lib/db";
import {
  categories,
  customers,
  invoiceItems,
  invoices,
  products,
  transactions,
} from "@/lib/db/schema";
import { getLowStockProducts } from "@/lib/inventory/queries";
import { markOverdueInvoices } from "@/lib/invoices/queries";
import {
  resolveDashboardRange,
  resolvePreviousRange,
  type DailyPoint,
  type DashboardFilters,
} from "./constants";
import { fillDateRange } from "./format";

function dashboardTag(businessId: string) {
  return `transactions:${businessId}`;
}

async function sumRange(
  businessId: string,
  from: string,
  to: string
): Promise<{ income: number; expense: number; net: number; margin: number }> {
  const [row] = await db
    .select({
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' then ${transactions.amount} else 0 end), 0)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.businessId, businessId),
        gte(transactions.date, from),
        lte(transactions.date, to)
      )
    );

  const income = parseFloat(row?.income ?? "0");
  const expense = parseFloat(row?.expense ?? "0");
  const net = income - expense;
  return { income, expense, net, margin: income > 0 ? (net / income) * 100 : 0 };
}

async function computeDailySeries(
  businessId: string,
  from: string,
  to: string
): Promise<DailyPoint[]> {
  const rows = await db
    .select({
      date: transactions.date,
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' then ${transactions.amount} else 0 end), 0)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.businessId, businessId),
        gte(transactions.date, from),
        lte(transactions.date, to)
      )
    )
    .groupBy(transactions.date)
    .orderBy(transactions.date);

  const points = rows.map((r) => ({
    date: r.date,
    income: parseFloat(r.income),
    expense: parseFloat(r.expense),
  }));

  return fillDateRange(points, from, to);
}

export type DashboardKpis = {
  revenue: { current: number; previous: number };
  expenses: { current: number; previous: number };
  netProfit: { current: number; previous: number };
  margin: { current: number; previous: number };
  dailySeries: DailyPoint[];
};

async function computeKpis(
  businessId: string,
  from: string,
  to: string,
  prevFrom: string,
  prevTo: string
): Promise<DashboardKpis> {
  const [current, previous, dailySeries] = await Promise.all([
    sumRange(businessId, from, to),
    sumRange(businessId, prevFrom, prevTo),
    computeDailySeries(businessId, from, to),
  ]);

  return {
    revenue: { current: current.income, previous: previous.income },
    expenses: { current: current.expense, previous: previous.expense },
    netProfit: { current: current.net, previous: previous.net },
    margin: { current: current.margin, previous: previous.margin },
    dailySeries,
  };
}

export type CategoryTotal = {
  id: string;
  name: string;
  color: string;
  total: number;
};

async function computeCategoryBreakdown(
  businessId: string,
  from: string,
  to: string
): Promise<{ expenseByCategory: CategoryTotal[]; topIncomeCategories: CategoryTotal[] }> {
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      color: categories.color,
      kind: categories.kind,
      total: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
    })
    .from(transactions)
    .innerJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.businessId, businessId),
        gte(transactions.date, from),
        lte(transactions.date, to)
      )
    )
    .groupBy(categories.id);

  const parsed = rows.map((r) => ({
    id: r.id,
    name: r.name,
    color: r.color,
    kind: r.kind,
    total: parseFloat(r.total),
  }));

  const expenseByCategory = parsed
    .filter((r) => r.kind === "expense")
    .sort((a, b) => b.total - a.total);

  const topIncomeCategories = parsed
    .filter((r) => r.kind === "income")
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return { expenseByCategory, topIncomeCategories };
}

export type TopProduct = { id: string; name: string; revenue: number; units: number };

async function computeTopProducts(
  businessId: string,
  from: string,
  to: string
): Promise<TopProduct[]> {
  const txnRows = await db
    .select({
      productId: transactions.productId,
      revenue: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
      units: sql<number>`count(${transactions.id})`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.businessId, businessId),
        gte(transactions.date, from),
        lte(transactions.date, to),
        isNotNull(transactions.productId)
      )
    )
    .groupBy(transactions.productId);

  const invoiceItemRows = await db
    .select({
      productId: invoiceItems.productId,
      revenue: sql<string>`coalesce(sum(${invoiceItems.lineTotal}), 0)`,
      units: sql<string>`coalesce(sum(${invoiceItems.quantity}), 0)`,
    })
    .from(invoiceItems)
    .innerJoin(invoices, eq(invoiceItems.invoiceId, invoices.id))
    .where(
      and(
        eq(invoices.businessId, businessId),
        gte(invoices.issuedDate, from),
        lte(invoices.issuedDate, to),
        sql`${invoices.status} != 'draft'`,
        isNotNull(invoiceItems.productId)
      )
    )
    .groupBy(invoiceItems.productId);

  const merged = new Map<string, { revenue: number; units: number }>();

  for (const row of txnRows) {
    if (!row.productId) continue;
    const entry = merged.get(row.productId) ?? { revenue: 0, units: 0 };
    entry.revenue += parseFloat(row.revenue);
    entry.units += Number(row.units);
    merged.set(row.productId, entry);
  }
  for (const row of invoiceItemRows) {
    if (!row.productId) continue;
    const entry = merged.get(row.productId) ?? { revenue: 0, units: 0 };
    entry.revenue += parseFloat(row.revenue);
    entry.units += parseFloat(row.units);
    merged.set(row.productId, entry);
  }

  if (merged.size === 0) return [];

  const productRows = await db
    .select({ id: products.id, name: products.name })
    .from(products)
    .where(inArray(products.id, Array.from(merged.keys())));
  const nameById = new Map(productRows.map((p) => [p.id, p.name]));

  return Array.from(merged.entries())
    .map(([id, stats]) => ({
      id,
      name: nameById.get(id) ?? "Deleted product",
      revenue: stats.revenue,
      units: stats.units,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);
}

export type TopCustomer = { id: string; name: string; revenue: number };

async function computeTopCustomers(
  businessId: string,
  from: string,
  to: string
): Promise<TopCustomer[]> {
  const revenueExpr = sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`;

  const rows = await db
    .select({ id: customers.id, name: customers.name, revenue: revenueExpr })
    .from(transactions)
    .innerJoin(customers, eq(transactions.customerId, customers.id))
    .where(
      and(
        eq(transactions.businessId, businessId),
        gte(transactions.date, from),
        lte(transactions.date, to)
      )
    )
    .groupBy(customers.id)
    .orderBy(desc(revenueExpr))
    .limit(5);

  return rows.map((r) => ({ id: r.id, name: r.name, revenue: parseFloat(r.revenue) }));
}

export type DashboardData = {
  kpis: DashboardKpis;
  categoryBreakdown: { expenseByCategory: CategoryTotal[]; topIncomeCategories: CategoryTotal[] };
  topProducts: TopProduct[];
  topCustomers: TopCustomer[];
};

async function computeDashboardData(
  businessId: string,
  from: string,
  to: string,
  prevFrom: string,
  prevTo: string
): Promise<DashboardData> {
  const [kpis, categoryBreakdown, topProducts, topCustomers] = await Promise.all([
    computeKpis(businessId, from, to, prevFrom, prevTo),
    computeCategoryBreakdown(businessId, from, to),
    computeTopProducts(businessId, from, to),
    computeTopCustomers(businessId, from, to),
  ]);

  return { kpis, categoryBreakdown, topProducts, topCustomers };
}

export async function getDashboardData(
  businessId: string,
  filters: DashboardFilters
): Promise<DashboardData> {
  const { from, to } = resolveDashboardRange(filters);
  const { from: prevFrom, to: prevTo } = resolvePreviousRange(filters);

  return unstable_cache(
    () => computeDashboardData(businessId, from, to, prevFrom, prevTo),
    ["dashboard-data", businessId, from, to, prevFrom, prevTo],
    { tags: [dashboardTag(businessId)], revalidate: 300 }
  )();
}

export type DashboardAlerts = {
  overdueInvoiceCount: number;
  lowStockCount: number;
  overBudgetCategories: { id: string; name: string; budget: number; spent: number }[];
};

async function computeAlerts(businessId: string): Promise<DashboardAlerts> {
  await markOverdueInvoices(businessId);

  const [overdueRow] = await db
    .select({ count: sql<number>`count(*)` })
    .from(invoices)
    .where(and(eq(invoices.businessId, businessId), eq(invoices.status, "overdue")));

  const lowStockProducts = await getLowStockProducts(businessId);

  const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(new Date()), "yyyy-MM-dd");

  const budgetRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      monthlyBudget: categories.monthlyBudget,
      spent: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
    })
    .from(categories)
    .leftJoin(
      transactions,
      and(
        eq(transactions.categoryId, categories.id),
        gte(transactions.date, monthStart),
        lte(transactions.date, monthEnd)
      )
    )
    .where(
      and(
        eq(categories.businessId, businessId),
        eq(categories.kind, "expense"),
        isNotNull(categories.monthlyBudget)
      )
    )
    .groupBy(categories.id);

  const overBudgetCategories = budgetRows
    .map((r) => ({
      id: r.id,
      name: r.name,
      budget: parseFloat(r.monthlyBudget ?? "0"),
      spent: parseFloat(r.spent),
    }))
    .filter((r) => r.spent > r.budget);

  return {
    overdueInvoiceCount: Number(overdueRow?.count ?? 0),
    lowStockCount: lowStockProducts.length,
    overBudgetCategories,
  };
}

export async function getDashboardAlerts(businessId: string): Promise<DashboardAlerts> {
  return unstable_cache(
    () => computeAlerts(businessId),
    ["dashboard-alerts", businessId],
    { tags: [dashboardTag(businessId)], revalidate: 300 }
  )();
}
