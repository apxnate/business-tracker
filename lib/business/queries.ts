import "server-only";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import { eq, and, asc } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  businesses,
  categories,
  customers,
  type Business,
} from "@/lib/db/schema";
import { ACTIVE_BUSINESS_COOKIE } from "./constants";

export async function getUserBusinesses(): Promise<Business[]> {
  const { userId } = await auth();
  if (!userId) return [];

  return db
    .select()
    .from(businesses)
    .where(eq(businesses.userId, userId))
    .orderBy(asc(businesses.createdAt));
}

/**
 * Reads the `activeBusinessId` cookie and verifies the business belongs to
 * the signed-in user before returning it. Falls back to the user's oldest
 * business if the cookie is missing, stale, or points to a business they
 * don't own.
 */
export async function getActiveBusiness(): Promise<Business | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const cookieStore = await cookies();
  const activeId = cookieStore.get(ACTIVE_BUSINESS_COOKIE)?.value;

  if (activeId) {
    const [business] = await db
      .select()
      .from(businesses)
      .where(and(eq(businesses.id, activeId), eq(businesses.userId, userId)))
      .limit(1);
    if (business) return business;
  }

  const [fallback] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.userId, userId))
    .orderBy(asc(businesses.createdAt))
    .limit(1);

  return fallback ?? null;
}

export async function getBusinessCategories(businessId: string) {
  return db
    .select()
    .from(categories)
    .where(eq(categories.businessId, businessId))
    .orderBy(asc(categories.kind), asc(categories.name));
}

export async function getBusinessCustomers(businessId: string) {
  return db
    .select({ id: customers.id, name: customers.name })
    .from(customers)
    .where(eq(customers.businessId, businessId))
    .orderBy(asc(customers.name));
}
