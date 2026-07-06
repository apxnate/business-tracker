import "server-only";
import { and, desc, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { format } from "date-fns";
import { db } from "@/lib/db";
import { categories, customers, products, transactions } from "@/lib/db/schema";
import { PAGE_SIZE, resolveDateRange, type TransactionFilters } from "./constants";

export type TransactionListItem = {
  id: string;
  kind: "income" | "expense";
  amount: string;
  description: string | null;
  date: string;
  createdAt: Date;
  category: { id: string; name: string; color: string; kind: "income" | "expense" };
  customer: { id: string; name: string } | null;
  product: { id: string; name: string } | null;
};

function buildWhere(businessId: string, filters: TransactionFilters): SQL {
  const conditions = [eq(transactions.businessId, businessId)];

  if (filters.kind !== "all") {
    conditions.push(eq(transactions.kind, filters.kind));
  }

  if (filters.categoryId !== "all") {
    conditions.push(eq(transactions.categoryId, filters.categoryId));
  }

  const { from, to } = resolveDateRange(filters);
  if (from) conditions.push(gte(transactions.date, from));
  if (to) conditions.push(lte(transactions.date, to));

  return and(...conditions)!;
}

export async function queryTransactions(
  businessId: string,
  filters: TransactionFilters,
  offset: number
): Promise<{ rows: TransactionListItem[]; hasMore: boolean }> {
  const where = buildWhere(businessId, filters);

  const rows = await db
    .select({
      id: transactions.id,
      kind: transactions.kind,
      amount: transactions.amount,
      description: transactions.description,
      date: transactions.date,
      createdAt: transactions.createdAt,
      category: {
        id: categories.id,
        name: categories.name,
        color: categories.color,
        kind: categories.kind,
      },
      customer: { id: customers.id, name: customers.name },
      product: { id: products.id, name: products.name },
    })
    .from(transactions)
    .innerJoin(categories, eq(transactions.categoryId, categories.id))
    .leftJoin(customers, eq(transactions.customerId, customers.id))
    .leftJoin(products, eq(transactions.productId, products.id))
    .where(where)
    .orderBy(
      desc(transactions.date),
      desc(transactions.createdAt),
      desc(transactions.id)
    )
    .limit(PAGE_SIZE + 1)
    .offset(offset);

  const hasMore = rows.length > PAGE_SIZE;
  return { rows: rows.slice(0, PAGE_SIZE), hasMore };
}

export async function queryTransactionTotals(
  businessId: string,
  filters: TransactionFilters
): Promise<{ income: number; expense: number; net: number }> {
  const where = buildWhere(businessId, filters);

  const [totals] = await db
    .select({
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' then ${transactions.amount} else 0 end), 0)`,
    })
    .from(transactions)
    .where(where);

  const income = parseFloat(totals?.income ?? "0");
  const expense = parseFloat(totals?.expense ?? "0");
  return { income, expense, net: income - expense };
}

export async function getDashboardSummary(businessId: string): Promise<{
  todayIncome: number;
  todayExpense: number;
  monthNet: number;
}> {
  const today = format(new Date(), "yyyy-MM-dd");

  const [todayTotals] = await db
    .select({
      income: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expense: sql<string>`coalesce(sum(case when ${transactions.kind} = 'expense' then ${transactions.amount} else 0 end), 0)`,
    })
    .from(transactions)
    .where(
      and(eq(transactions.businessId, businessId), eq(transactions.date, today))
    );

  const monthTotals = await queryTransactionTotals(businessId, {
    kind: "all",
    range: "month",
    categoryId: "all",
  });

  return {
    todayIncome: parseFloat(todayTotals?.income ?? "0"),
    todayExpense: parseFloat(todayTotals?.expense ?? "0"),
    monthNet: monthTotals.net,
  };
}
