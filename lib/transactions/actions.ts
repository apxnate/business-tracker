"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, customers, transactions } from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { transactionFormSchema, type TransactionFormValues } from "./schema";
import {
  queryTransactions,
  queryTransactionTotals,
  type TransactionListItem,
} from "./queries";
import type { TransactionFilters } from "./constants";

async function requireActiveBusiness() {
  const business = await getActiveBusiness();
  if (!business) throw new Error("No active business selected.");
  return business;
}

async function resolveCategory(categoryId: string, businessId: string) {
  const [category] = await db
    .select({
      id: categories.id,
      name: categories.name,
      color: categories.color,
      kind: categories.kind,
    })
    .from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.businessId, businessId)))
    .limit(1);
  if (!category) throw new Error("Category not found.");
  return category;
}

async function resolveCustomer(customerId: string, businessId: string) {
  const [customer] = await db
    .select({ id: customers.id, name: customers.name })
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))
    .limit(1);
  if (!customer) throw new Error("Customer not found.");
  return customer;
}

export async function fetchTransactionsPage(
  filters: TransactionFilters,
  offset: number
) {
  const business = await requireActiveBusiness();
  return queryTransactions(business.id, filters, offset);
}

export async function fetchTransactionTotals(filters: TransactionFilters) {
  const business = await requireActiveBusiness();
  return queryTransactionTotals(business.id, filters);
}

export async function createTransaction(
  input: TransactionFormValues
): Promise<TransactionListItem> {
  const business = await requireActiveBusiness();
  const values = transactionFormSchema.parse(input);

  const category = await resolveCategory(values.categoryId, business.id);
  if (category.kind !== values.kind) {
    throw new Error("Category doesn't match the selected kind.");
  }

  const customer = values.customerId
    ? await resolveCustomer(values.customerId, business.id)
    : null;

  const [created] = await db
    .insert(transactions)
    .values({
      businessId: business.id,
      kind: values.kind,
      amount: values.amount,
      categoryId: values.categoryId,
      description: values.description || null,
      date: values.date,
      customerId: values.customerId ?? null,
    })
    .returning();

  return {
    id: created.id,
    kind: created.kind,
    amount: created.amount,
    description: created.description,
    date: created.date,
    createdAt: created.createdAt,
    category,
    customer,
  };
}

export async function updateTransaction(
  id: string,
  input: TransactionFormValues
): Promise<TransactionListItem> {
  const business = await requireActiveBusiness();
  const values = transactionFormSchema.parse(input);

  const category = await resolveCategory(values.categoryId, business.id);
  if (category.kind !== values.kind) {
    throw new Error("Category doesn't match the selected kind.");
  }

  const customer = values.customerId
    ? await resolveCustomer(values.customerId, business.id)
    : null;

  const [updated] = await db
    .update(transactions)
    .set({
      kind: values.kind,
      amount: values.amount,
      categoryId: values.categoryId,
      description: values.description || null,
      date: values.date,
      customerId: values.customerId ?? null,
    })
    .where(
      and(eq(transactions.id, id), eq(transactions.businessId, business.id))
    )
    .returning();

  if (!updated) throw new Error("Transaction not found.");

  return {
    id: updated.id,
    kind: updated.kind,
    amount: updated.amount,
    description: updated.description,
    date: updated.date,
    createdAt: updated.createdAt,
    category,
    customer,
  };
}

export async function deleteTransaction(id: string): Promise<void> {
  const business = await requireActiveBusiness();

  const result = await db
    .delete(transactions)
    .where(
      and(eq(transactions.id, id), eq(transactions.businessId, business.id))
    )
    .returning({ id: transactions.id });

  if (result.length === 0) throw new Error("Transaction not found.");
}
