import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  categories,
  customers,
  invoices,
  invoiceStatusEnum,
  transactions,
} from "@/lib/db/schema";

export type InvoiceStatus = (typeof invoiceStatusEnum.enumValues)[number];

export type CustomerWithStats = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  createdAt: Date;
  totalRevenue: number;
  lastTransactionDate: string | null;
  transactionCount: number;
};

export async function getCustomersWithStats(
  businessId: string
): Promise<CustomerWithStats[]> {
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      email: customers.email,
      phone: customers.phone,
      notes: customers.notes,
      createdAt: customers.createdAt,
      totalRevenue: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      lastTransactionDate: sql<string | null>`max(${transactions.date})`,
      transactionCount: sql<number>`count(${transactions.id}) filter (where ${transactions.kind} = 'income')`,
    })
    .from(customers)
    .leftJoin(transactions, eq(transactions.customerId, customers.id))
    .where(eq(customers.businessId, businessId))
    .groupBy(customers.id)
    .orderBy(asc(customers.name));

  return rows.map((row) => ({
    ...row,
    totalRevenue: parseFloat(row.totalRevenue),
    transactionCount: Number(row.transactionCount),
  }));
}

export type CustomerDetail = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  createdAt: Date;
  totalRevenue: number;
  transactionCount: number;
  averageOrderValue: number;
};

export async function getCustomerDetail(
  businessId: string,
  customerId: string
): Promise<CustomerDetail | null> {
  const [row] = await db
    .select({
      id: customers.id,
      name: customers.name,
      email: customers.email,
      phone: customers.phone,
      notes: customers.notes,
      createdAt: customers.createdAt,
      totalRevenue: sql<string>`coalesce(sum(case when ${transactions.kind} = 'income' then ${transactions.amount} else 0 end), 0)`,
      transactionCount: sql<number>`count(${transactions.id}) filter (where ${transactions.kind} = 'income')`,
    })
    .from(customers)
    .leftJoin(transactions, eq(transactions.customerId, customers.id))
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))
    .groupBy(customers.id)
    .limit(1);

  if (!row) return null;

  const totalRevenue = parseFloat(row.totalRevenue);
  const transactionCount = Number(row.transactionCount);

  return {
    ...row,
    totalRevenue,
    transactionCount,
    averageOrderValue: transactionCount > 0 ? totalRevenue / transactionCount : 0,
  };
}

export type CustomerTimelineItem =
  | {
      type: "transaction";
      id: string;
      date: string;
      kind: "income" | "expense";
      amount: string;
      categoryName: string;
      description: string | null;
    }
  | {
      type: "invoice";
      id: string;
      date: string;
      invoiceNumber: string;
      status: InvoiceStatus;
      total: string;
    };

export async function getCustomerTimeline(
  businessId: string,
  customerId: string
): Promise<CustomerTimelineItem[]> {
  const txnRows = await db
    .select({
      id: transactions.id,
      date: transactions.date,
      kind: transactions.kind,
      amount: transactions.amount,
      description: transactions.description,
      categoryName: categories.name,
    })
    .from(transactions)
    .innerJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.businessId, businessId),
        eq(transactions.customerId, customerId)
      )
    )
    .orderBy(desc(transactions.date), desc(transactions.createdAt));

  const invoiceRows = await db
    .select({
      id: invoices.id,
      date: invoices.issuedDate,
      invoiceNumber: invoices.invoiceNumber,
      status: invoices.status,
      total: invoices.total,
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.businessId, businessId),
        eq(invoices.customerId, customerId)
      )
    )
    .orderBy(desc(invoices.issuedDate));

  const merged: CustomerTimelineItem[] = [
    ...txnRows.map((row) => ({ type: "transaction" as const, ...row })),
    ...invoiceRows.map((row) => ({ type: "invoice" as const, ...row })),
  ];

  return merged.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
