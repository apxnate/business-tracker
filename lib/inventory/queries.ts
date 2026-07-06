import "server-only";
import { and, asc, eq, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, type Product } from "@/lib/db/schema";

export async function getProducts(businessId: string): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.businessId, businessId))
    .orderBy(asc(products.name));
}

export async function getLowStockProducts(
  businessId: string
): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.businessId, businessId),
        lte(products.stock, products.lowStockThreshold)
      )
    )
    .orderBy(asc(products.stock));
}

/** Low-stock products across every business, for the daily cron job. */
export async function getAllLowStockProducts(): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(lte(products.stock, products.lowStockThreshold))
    .orderBy(asc(products.stock));
}
