"use server";

import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import {
  categories,
  customers,
  invoiceItems,
  invoices,
  products,
  transactions,
} from "@/lib/db/schema";
import { getActiveBusiness } from "@/lib/business/queries";
import { businessCacheTag } from "@/lib/cache";
import {
  invoiceFormSchema,
  markPaidSchema,
  type InvoiceFormValues,
  type MarkPaidValues,
} from "./schema";
import { computeInvoiceTotals } from "./constants";
import {
  generateInvoiceNumber,
  getInvoiceDetail,
  getInvoices,
  type InvoiceDetail,
  type InvoiceListItem,
  type InvoiceStatusFilter,
} from "./queries";

async function requireActiveBusiness() {
  const business = await getActiveBusiness();
  if (!business) throw new Error("No active business selected.");
  return business;
}

async function resolveCustomer(customerId: string, businessId: string) {
  const [customer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.id, customerId), eq(customers.businessId, businessId)))
    .limit(1);
  if (!customer) throw new Error("Customer not found.");
  return customer;
}

async function assertProductsOwned(
  productIds: string[],
  businessId: string
) {
  if (productIds.length === 0) return;
  const rows = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.businessId, businessId));
  const owned = new Set(rows.map((r) => r.id));
  for (const id of productIds) {
    if (!owned.has(id)) throw new Error("Product not found.");
  }
}

export async function fetchInvoices(
  statusFilter: InvoiceStatusFilter
): Promise<InvoiceListItem[]> {
  const business = await requireActiveBusiness();
  return getInvoices(business.id, statusFilter);
}

export async function createInvoice(
  input: InvoiceFormValues,
  status: "draft" | "sent"
): Promise<InvoiceDetail> {
  const business = await requireActiveBusiness();
  const values = invoiceFormSchema.parse(input);

  await resolveCustomer(values.customerId, business.id);
  const productIds = values.items
    .map((item) => item.productId)
    .filter((id): id is string => !!id);
  await assertProductsOwned(productIds, business.id);

  const { subtotal, tax, total } = computeInvoiceTotals(
    values.items,
    values.taxPercent
  );
  const invoiceNumber = await generateInvoiceNumber(business.id);

  const [created] = await db
    .insert(invoices)
    .values({
      businessId: business.id,
      invoiceNumber,
      customerId: values.customerId,
      status,
      issuedDate: values.issuedDate,
      dueDate: values.dueDate,
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
    })
    .returning();

  await db.insert(invoiceItems).values(
    values.items.map((item) => ({
      invoiceId: created.id,
      productId: item.productId ?? null,
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: (
        parseFloat(item.quantity) * parseFloat(item.unitPrice)
      ).toFixed(2),
    }))
  );

  const detail = await getInvoiceDetail(business.id, created.id);
  if (!detail) throw new Error("Couldn't load the invoice you just created.");

  revalidateTag(businessCacheTag(business.id));
  return detail;
}

export async function markInvoiceSent(id: string): Promise<void> {
  const business = await requireActiveBusiness();

  const result = await db
    .update(invoices)
    .set({ status: "sent" })
    .where(
      and(
        eq(invoices.id, id),
        eq(invoices.businessId, business.id),
        eq(invoices.status, "draft")
      )
    )
    .returning({ id: invoices.id });

  if (result.length === 0) {
    throw new Error("Only draft invoices can be marked as sent.");
  }

  revalidateTag(businessCacheTag(business.id));
}

export async function markInvoicePaid(
  id: string,
  input: MarkPaidValues
): Promise<void> {
  const business = await requireActiveBusiness();
  const values = markPaidSchema.parse(input);

  const [invoice] = await db
    .select({
      id: invoices.id,
      status: invoices.status,
      total: invoices.total,
      customerId: invoices.customerId,
      invoiceNumber: invoices.invoiceNumber,
    })
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.businessId, business.id)))
    .limit(1);

  if (!invoice) throw new Error("Invoice not found.");
  if (invoice.status === "paid") throw new Error("Invoice is already paid.");

  const [category] = await db
    .select({ id: categories.id, kind: categories.kind })
    .from(categories)
    .where(
      and(
        eq(categories.id, values.categoryId),
        eq(categories.businessId, business.id)
      )
    )
    .limit(1);
  if (!category) throw new Error("Category not found.");
  if (category.kind !== "income") {
    throw new Error("Choose an income category.");
  }

  await db
    .update(invoices)
    .set({ status: "paid" })
    .where(and(eq(invoices.id, id), eq(invoices.businessId, business.id)));

  await db.insert(transactions).values({
    businessId: business.id,
    kind: "income",
    amount: invoice.total,
    categoryId: values.categoryId,
    description: `Invoice ${invoice.invoiceNumber}`,
    date: values.date,
    customerId: invoice.customerId,
    invoiceId: invoice.id,
  });

  revalidateTag(businessCacheTag(business.id));
}
