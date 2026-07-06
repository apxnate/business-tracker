"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import {
  categories,
  customers,
  products,
  stockMovements,
  transactions,
} from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { businessCacheTag } from "@/lib/cache";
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

async function resolveProduct(productId: string, businessId: string) {
  const [product] = await db
    .select({ id: products.id, name: products.name })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.businessId, businessId)))
    .limit(1);
  if (!product) throw new Error("Product not found.");
  return product;
}

/**
 * Keeps product stock in sync with which product (if any) a sale
 * transaction links to: reverses the old link's decrement, applies the
 * new link's decrement. A no-op when the link didn't change.
 */
async function reconcileProductLink(
  oldProductId: string | null,
  newProductId: string | null
) {
  if (oldProductId === newProductId) return;

  if (oldProductId) {
    await db
      .update(products)
      .set({ stock: sql`${products.stock} + 1` })
      .where(eq(products.id, oldProductId));
    await db.insert(stockMovements).values({
      productId: oldProductId,
      delta: 1,
      reason: "correction",
      note: "Unlinked from a sale transaction",
    });
  }

  if (newProductId) {
    await db
      .update(products)
      .set({ stock: sql`${products.stock} - 1` })
      .where(eq(products.id, newProductId));
    await db.insert(stockMovements).values({
      productId: newProductId,
      delta: -1,
      reason: "sale",
      note: "Linked to a sale transaction",
    });
  }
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

  const product = values.productId
    ? await resolveProduct(values.productId, business.id)
    : null;

  if (product && values.kind !== "income") {
    throw new Error("Only income transactions can be linked to a product.");
  }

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
      productId: values.productId ?? null,
    })
    .returning();

  if (product) {
    await reconcileProductLink(null, product.id);
  }

  revalidateTag(businessCacheTag(business.id));

  return {
    id: created.id,
    kind: created.kind,
    amount: created.amount,
    description: created.description,
    date: created.date,
    createdAt: created.createdAt,
    category,
    customer,
    product,
  };
}

export async function updateTransaction(
  id: string,
  input: TransactionFormValues
): Promise<TransactionListItem> {
  const business = await requireActiveBusiness();
  const values = transactionFormSchema.parse(input);

  const [existing] = await db
    .select({ productId: transactions.productId })
    .from(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.businessId, business.id)))
    .limit(1);
  if (!existing) throw new Error("Transaction not found.");

  const category = await resolveCategory(values.categoryId, business.id);
  if (category.kind !== values.kind) {
    throw new Error("Category doesn't match the selected kind.");
  }

  const customer = values.customerId
    ? await resolveCustomer(values.customerId, business.id)
    : null;

  const product = values.productId
    ? await resolveProduct(values.productId, business.id)
    : null;

  if (product && values.kind !== "income") {
    throw new Error("Only income transactions can be linked to a product.");
  }

  const [updated] = await db
    .update(transactions)
    .set({
      kind: values.kind,
      amount: values.amount,
      categoryId: values.categoryId,
      description: values.description || null,
      date: values.date,
      customerId: values.customerId ?? null,
      productId: values.productId ?? null,
    })
    .where(
      and(eq(transactions.id, id), eq(transactions.businessId, business.id))
    )
    .returning();

  if (!updated) throw new Error("Transaction not found.");

  await reconcileProductLink(existing.productId, product?.id ?? null);

  revalidateTag(businessCacheTag(business.id));

  return {
    id: updated.id,
    kind: updated.kind,
    amount: updated.amount,
    description: updated.description,
    date: updated.date,
    createdAt: updated.createdAt,
    category,
    customer,
    product,
  };
}

export async function deleteTransaction(id: string): Promise<void> {
  const business = await requireActiveBusiness();

  const result = await db
    .delete(transactions)
    .where(
      and(eq(transactions.id, id), eq(transactions.businessId, business.id))
    )
    .returning({ id: transactions.id, productId: transactions.productId });

  if (result.length === 0) throw new Error("Transaction not found.");

  const [deleted] = result;
  if (deleted.productId) {
    await reconcileProductLink(deleted.productId, null);
  }

  revalidateTag(businessCacheTag(business.id));
}
