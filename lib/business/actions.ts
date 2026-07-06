"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  businesses,
  categories,
  insertBusinessSchema,
  insertCategorySchema,
  type businessTypeEnum,
  type categoryKindEnum,
} from "@/lib/db/schema";
import { DEFAULT_CATEGORIES } from "./default-categories";
import { ACTIVE_BUSINESS_COOKIE } from "./constants";
import { businessCacheTag } from "@/lib/cache";

type BusinessType = (typeof businessTypeEnum.enumValues)[number];
type CategoryKind = (typeof categoryKindEnum.enumValues)[number];

async function requireUserId() {
  const { userId } = await auth();
  if (!userId) throw new Error("Not signed in.");
  return userId;
}

async function assertOwnsBusiness(businessId: string, userId: string) {
  const [business] = await db
    .select({ id: businesses.id })
    .from(businesses)
    .where(and(eq(businesses.id, businessId), eq(businesses.userId, userId)))
    .limit(1);
  if (!business) throw new Error("Business not found.");
}

async function setActiveBusinessCookie(businessId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_BUSINESS_COOKIE, businessId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function createBusiness(input: {
  name: string;
  type: BusinessType;
}): Promise<{ id: string }> {
  const userId = await requireUserId();

  const parsed = insertBusinessSchema
    .pick({ name: true, type: true })
    .parse(input);

  const [business] = await db
    .insert(businesses)
    .values({ userId, name: parsed.name, type: parsed.type })
    .returning();

  const defaults = DEFAULT_CATEGORIES[business.type];
  await db.insert(categories).values(
    defaults.map((category) => ({
      businessId: business.id,
      name: category.name,
      kind: category.kind,
      color: category.color,
    }))
  );

  await setActiveBusinessCookie(business.id);

  revalidatePath("/", "layout");
  revalidateTag(businessCacheTag(business.id));
  return { id: business.id };
}

export async function setActiveBusiness(businessId: string) {
  const userId = await requireUserId();
  await assertOwnsBusiness(businessId, userId);
  await setActiveBusinessCookie(businessId);
  revalidatePath("/", "layout");
}

export async function renameBusiness(businessId: string, name: string) {
  const userId = await requireUserId();
  const parsed = insertBusinessSchema.pick({ name: true }).parse({ name });

  const result = await db
    .update(businesses)
    .set({ name: parsed.name })
    .where(and(eq(businesses.id, businessId), eq(businesses.userId, userId)))
    .returning({ id: businesses.id });

  if (result.length === 0) throw new Error("Business not found.");

  revalidatePath("/", "layout");
  revalidatePath("/settings/businesses");
  revalidateTag(businessCacheTag(businessId));
}

export async function deleteBusiness(businessId: string) {
  const userId = await requireUserId();

  const result = await db
    .delete(businesses)
    .where(and(eq(businesses.id, businessId), eq(businesses.userId, userId)))
    .returning({ id: businesses.id });

  if (result.length === 0) throw new Error("Business not found.");

  const cookieStore = await cookies();
  if (cookieStore.get(ACTIVE_BUSINESS_COOKIE)?.value === businessId) {
    cookieStore.delete(ACTIVE_BUSINESS_COOKIE);
  }

  revalidatePath("/", "layout");
  revalidatePath("/settings/businesses");
  revalidateTag(businessCacheTag(businessId));
}

export async function createCategory(
  businessId: string,
  input: {
    name: string;
    kind: CategoryKind;
    color: string;
    monthlyBudget?: string | null;
  }
) {
  const userId = await requireUserId();
  await assertOwnsBusiness(businessId, userId);

  const parsed = insertCategorySchema
    .pick({ name: true, kind: true, color: true })
    .parse(input);

  await db.insert(categories).values({
    businessId,
    ...parsed,
    monthlyBudget: input.monthlyBudget || null,
  });
  revalidatePath("/settings/businesses");
  revalidateTag(businessCacheTag(businessId));
}

export async function updateCategory(
  categoryId: string,
  input: { name: string; color: string; monthlyBudget?: string | null }
) {
  const userId = await requireUserId();

  const [owned] = await db
    .select({ id: categories.id, businessId: categories.businessId })
    .from(categories)
    .innerJoin(businesses, eq(categories.businessId, businesses.id))
    .where(and(eq(categories.id, categoryId), eq(businesses.userId, userId)))
    .limit(1);

  if (!owned) throw new Error("Category not found.");

  const parsed = insertCategorySchema
    .pick({ name: true, color: true })
    .parse(input);

  await db
    .update(categories)
    .set({ ...parsed, monthlyBudget: input.monthlyBudget || null })
    .where(eq(categories.id, categoryId));

  revalidatePath("/settings/businesses");
  revalidateTag(businessCacheTag(owned.businessId));
}

export async function deleteCategory(categoryId: string) {
  const userId = await requireUserId();

  const [owned] = await db
    .select({ id: categories.id, businessId: categories.businessId })
    .from(categories)
    .innerJoin(businesses, eq(categories.businessId, businesses.id))
    .where(and(eq(categories.id, categoryId), eq(businesses.userId, userId)))
    .limit(1);

  if (!owned) throw new Error("Category not found.");

  try {
    await db.delete(categories).where(eq(categories.id, categoryId));
  } catch {
    throw new Error(
      "This category is used by existing transactions and can't be deleted."
    );
  }

  revalidatePath("/settings/businesses");
  revalidateTag(businessCacheTag(owned.businessId));
}
