"use server";

import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { customers, type Customer } from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { businessCacheTag } from "@/lib/cache";
import { customerFormSchema, type CustomerFormValues } from "./schema";

async function requireActiveBusiness() {
  const business = await getActiveBusiness();
  if (!business) throw new Error("No active business selected.");
  return business;
}

export async function createCustomer(
  input: CustomerFormValues
): Promise<Customer> {
  const business = await requireActiveBusiness();
  const values = customerFormSchema.parse(input);

  const [created] = await db
    .insert(customers)
    .values({
      businessId: business.id,
      name: values.name,
      email: values.email || null,
      phone: values.phone || null,
      notes: values.notes || null,
    })
    .returning();

  revalidateTag(businessCacheTag(business.id));
  return created;
}

export async function updateCustomer(
  id: string,
  input: CustomerFormValues
): Promise<Customer> {
  const business = await requireActiveBusiness();
  const values = customerFormSchema.parse(input);

  const [updated] = await db
    .update(customers)
    .set({
      name: values.name,
      email: values.email || null,
      phone: values.phone || null,
      notes: values.notes || null,
    })
    .where(and(eq(customers.id, id), eq(customers.businessId, business.id)))
    .returning();

  if (!updated) throw new Error("Customer not found.");
  revalidateTag(businessCacheTag(business.id));
  return updated;
}
