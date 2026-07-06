import "server-only";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";
import { db } from "@/lib/db";
import {
  categories,
  customers,
  invoices,
  products,
  transactions,
} from "@/lib/db/schema";
import { getLowStockProducts } from "@/lib/inventory/queries";
import { markOverdueInvoices } from "@/lib/invoices/queries";
import { computeMargin } from "@/lib/inventory/constants";

const ISO = "yyyy-MM-dd";
const PERIOD_DAYS = 90;

export type BusinessSnapshot = {
  businessName: string;
  currency: string;
  periodDays: number;
  revenueByDay: { date: string; income: number; expense: number }[];
  expensesByCategory: { name: string; total: number }[];
  topProductsByMargin: { name: string; marginPercent: number }[];
  bottomProductsByMargin: { name: string; marginPercent: number }[];
  topCustomers: { name: string; revenue: number }[];
  overdueInvoices: {
    invoiceNumber: string;
    customerName: string;
    daysOverdue: number;
    total: number;
  }[];
  lowStockItems: { name: string; stock: number; lowStockThreshold: number }[];
  monthOverMonth: {
    thisMonthRevenue: number;
    lastMonthRevenue: number;
    revenueGrowthPercent: number | null;
    thisMonthExpenses: number;
    lastMonthExpenses: number;
    expenseGrowthPercent: number | null;
  };
};

function growthPercent(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

async function sumDateRange(
  businessId: string,
  from: string,
  to: string
): Promise<{ income: number; expense: number }> {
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

  return { income: parseFloat(row?.income ?? "0"), expense: parseFloat(row?.expense ?? "0") };
}

export async function buildBusinessSnapshot(
  businessId: string,
  businessName: string,
  currency: string
): Promise<BusinessSnapshot> {
  const today = new Date();
  const from = format(subDays(today, PERIOD_DAYS - 1), ISO);
  const to = format(today, ISO);

  await markOverdueInvoices(businessId);

  const thisMonthStart = format(startOfMonth(today), ISO);
  const thisMonthEnd = format(endOfMonth(today), ISO);
  const lastMonth = subMonths(today, 1);
  const lastMonthStart = format(startOfMonth(lastMonth), ISO);
  const lastMonthEnd = format(endOfMonth(lastMonth), ISO);

  const [
    revenueRows,
    expenseCategoryRows,
    allProducts,
    customerRows,
    overdueInvoiceRows,
    lowStockProducts,
    thisMonthTotals,
    lastMonthTotals,
  ] = await Promise.all([
    db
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
      .orderBy(transactions.date),

    db
      .select({
        name: categories.name,
        total: sql<string>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .innerJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          eq(transactions.businessId, businessId),
          eq(transactions.kind, "expense"),
          gte(transactions.date, from),
          lte(transactions.date, to)
        )
      )
      .groupBy(categories.name),

    db
      .select({ name: products.name, price: products.price, cost: products.cost })
      .from(products)
      .where(eq(products.businessId, businessId)),

    db
      .select({
        name: customers.name,
        revenue: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      })
      .from(transactions)
      .innerJoin(customers, eq(transactions.customerId, customers.id))
      .where(
        and(
          eq(transactions.businessId, businessId),
          gte(transactions.date, from),
          lte(transactions.date, to)
        )
      )
      .groupBy(customers.name)
      .orderBy(
        desc(
          sql`sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end)`
        )
      )
      .limit(5),

    db
      .select({
        invoiceNumber: invoices.invoiceNumber,
        customerName: customers.name,
        dueDate: invoices.dueDate,
        total: invoices.total,
      })
      .from(invoices)
      .innerJoin(customers, eq(invoices.customerId, customers.id))
      .where(and(eq(invoices.businessId, businessId), eq(invoices.status, "overdue"))),

    getLowStockProducts(businessId),

    sumDateRange(businessId, thisMonthStart, thisMonthEnd),
    sumDateRange(businessId, lastMonthStart, lastMonthEnd),
  ]);

  const revenueByDay = revenueRows.map((r) => ({
    date: r.date,
    income: parseFloat(r.income),
    expense: parseFloat(r.expense),
  }));

  const expensesByCategory = expenseCategoryRows.map((r) => ({
    name: r.name,
    total: parseFloat(r.total),
  }));

  const productMargins = allProducts
    .map((p) => ({
      name: p.name,
      marginPercent: computeMargin(parseFloat(p.price), parseFloat(p.cost)),
    }))
    .filter((p): p is { name: string; marginPercent: number } => p.marginPercent !== null);

  const topProductsByMargin = [...productMargins]
    .sort((a, b) => b.marginPercent - a.marginPercent)
    .slice(0, 5);
  const bottomProductsByMargin = [...productMargins]
    .sort((a, b) => a.marginPercent - b.marginPercent)
    .slice(0, 5);

  const topCustomers = customerRows
    .map((r) => ({ name: r.name, revenue: parseFloat(r.revenue) }))
    .filter((c) => c.revenue > 0);

  const overdueInvoices = overdueInvoiceRows.map((r) => ({
    invoiceNumber: r.invoiceNumber,
    customerName: r.customerName,
    daysOverdue: Math.max(
      0,
      differenceInCalendarDays(today, new Date(r.dueDate))
    ),
    total: parseFloat(r.total),
  }));

  const lowStockItems = lowStockProducts.map((p) => ({
    name: p.name,
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold,
  }));

  return {
    businessName,
    currency,
    periodDays: PERIOD_DAYS,
    revenueByDay,
    expensesByCategory,
    topProductsByMargin,
    bottomProductsByMargin,
    topCustomers,
    overdueInvoices,
    lowStockItems,
    monthOverMonth: {
      thisMonthRevenue: thisMonthTotals.income,
      lastMonthRevenue: lastMonthTotals.income,
      revenueGrowthPercent: growthPercent(
        thisMonthTotals.income,
        lastMonthTotals.income
      ),
      thisMonthExpenses: thisMonthTotals.expense,
      lastMonthExpenses: lastMonthTotals.expense,
      expenseGrowthPercent: growthPercent(
        thisMonthTotals.expense,
        lastMonthTotals.expense
      ),
    },
  };
}
