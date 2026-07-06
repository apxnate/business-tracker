"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { products, stockMovements, type Product } from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { businessCacheTag } from "@/lib/cache";
import {
  productFormSchema,
  stockAdjustmentSchema,
  type ProductFormValues,
  type StockAdjustmentValues,
} from "./schema";

async function requireActiveBusiness() {
  const business = await getActiveBusiness();
  if (!business) throw new Error("No active business selected.");
  return business;
}

function skuPrefix(name: string): string {
  const letters = name.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return (letters.slice(0, 3) || "SKU").padEnd(3, "X");
}

async function generateUniqueSku(
  businessId: string,
  name: string
): Promise<string> {
  const prefix = skuPrefix(name);

  for (let attempt = 0; attempt < 5; attempt++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${prefix}-${suffix}`;
    const [existing] = await db
      .select({ id: products.id })
      .from(products)
      .where(
        and(eq(products.businessId, businessId), eq(products.sku, candidate))
      )
      .limit(1);
    if (!existing) return candidate;
  }

  return `${prefix}-${Date.now().toString().slice(-6)}`;
}

async function assertOwnsProduct(productId: string, businessId: string) {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.businessId, businessId)))
    .limit(1);
  if (!product) throw new Error("Product not found.");
  return product;
}

export async function createProduct(
  input: ProductFormValues
): Promise<Product> {
  const business = await requireActiveBusiness();
  const values = productFormSchema.parse(input);

  const sku = values.sku?.trim()
    ? values.sku.trim()
    : await generateUniqueSku(business.id, values.name);

  const [created] = await db
    .insert(products)
    .values({
      businessId: business.id,
      name: values.name,
      sku,
      price: values.price,
      cost: values.cost,
      stock: parseInt(values.stock, 10),
      lowStockThreshold: parseInt(values.lowStockThreshold, 10),
    })
    .returning();

  revalidateTag(businessCacheTag(business.id));
  return created;
}

export async function updateProduct(
  id: string,
  input: ProductFormValues
): Promise<Product> {
  const business = await requireActiveBusiness();
  await assertOwnsProduct(id, business.id);
  const values = productFormSchema.parse(input);

  const sku = values.sku?.trim()
    ? values.sku.trim()
    : await generateUniqueSku(business.id, values.name);

  const [updated] = await db
    .update(products)
    .set({
      name: values.name,
      sku,
      price: values.price,
      cost: values.cost,
      lowStockThreshold: parseInt(values.lowStockThreshold, 10),
    })
    .where(and(eq(products.id, id), eq(products.businessId, business.id)))
    .returning();

  if (!updated) throw new Error("Product not found.");
  revalidateTag(businessCacheTag(business.id));
  return updated;
}

export async function adjustStock(
  productId: string,
  input: StockAdjustmentValues
): Promise<Product> {
  const business = await requireActiveBusiness();
  await assertOwnsProduct(productId, business.id);
  const values = stockAdjustmentSchema.parse(input);

  const delta =
    values.direction === "add"
      ? parseInt(values.quantity, 10)
      : -parseInt(values.quantity, 10);

  const [updated] = await db
    .update(products)
    .set({ stock: sql`${products.stock} + ${delta}` })
    .where(
      and(eq(products.id, productId), eq(products.businessId, business.id))
    )
    .returning();

  if (!updated) throw new Error("Product not found.");

  await db.insert(stockMovements).values({
    productId,
    delta,
    reason: values.reason,
    note: values.note || null,
  });

  revalidateTag(businessCacheTag(business.id));
  return updated;
}
