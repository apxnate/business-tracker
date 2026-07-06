import "server-only";
import { and, desc, eq, like, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  customers,
  invoiceItems,
  invoices,
  products,
  type InvoiceItem,
} from "@/lib/db/schema";

export type InvoiceStatusFilter =
  | "all"
  | "draft"
  | "sent"
  | "paid"
  | "overdue";

/** Flips any 'sent' invoice whose due date has passed to 'overdue'. */
export async function markOverdueInvoices(businessId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  await db
    .update(invoices)
    .set({ status: "overdue" })
    .where(
      and(
        eq(invoices.businessId, businessId),
        eq(invoices.status, "sent"),
        lt(invoices.dueDate, today)
      )
    );
}

/**
 * Same as markOverdueInvoices but across every business at once, for the
 * daily cron job. Returns the distinct business IDs that had at least one
 * invoice flipped, so callers can revalidate just those businesses' cache.
 */
export async function markAllOverdueInvoices(): Promise<string[]> {
  const today = new Date().toISOString().slice(0, 10);
  const updated = await db
    .update(invoices)
    .set({ status: "overdue" })
    .where(and(eq(invoices.status, "sent"), lt(invoices.dueDate, today)))
    .returning({ businessId: invoices.businessId });

  return [...new Set(updated.map((row) => row.businessId))];
}

export type InvoiceListItem = {
  id: string;
  invoiceNumber: string;
  status: "draft" | "sent" | "paid" | "overdue";
  dueDate: string;
  total: string;
  customer: { id: string; name: string };
};

export async function getInvoices(
  businessId: string,
  statusFilter: InvoiceStatusFilter
): Promise<InvoiceListItem[]> {
  await markOverdueInvoices(businessId);

  const conditions = [eq(invoices.businessId, businessId)];
  if (statusFilter !== "all") {
    conditions.push(eq(invoices.status, statusFilter));
  }

  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      status: invoices.status,
      dueDate: invoices.dueDate,
      total: invoices.total,
      customer: { id: customers.id, name: customers.name },
    })
    .from(invoices)
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(and(...conditions))
    .orderBy(desc(invoices.issuedDate), desc(invoices.createdAt));

  return rows;
}

export type InvoiceDetail = {
  id: string;
  invoiceNumber: string;
  status: "draft" | "sent" | "paid" | "overdue";
  issuedDate: string;
  dueDate: string;
  subtotal: string;
  tax: string;
  total: string;
  customer: { id: string; name: string; email: string | null; phone: string | null };
  items: (InvoiceItem & { productName: string | null })[];
};

export async function getInvoiceDetail(
  businessId: string,
  invoiceId: string
): Promise<InvoiceDetail | null> {
  await markOverdueInvoices(businessId);

  const [invoice] = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      status: invoices.status,
      issuedDate: invoices.issuedDate,
      dueDate: invoices.dueDate,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      total: invoices.total,
      customer: {
        id: customers.id,
        name: customers.name,
        email: customers.email,
        phone: customers.phone,
      },
    })
    .from(invoices)
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(and(eq(invoices.id, invoiceId), eq(invoices.businessId, businessId)))
    .limit(1);

  if (!invoice) return null;

  const items = await db
    .select({
      id: invoiceItems.id,
      invoiceId: invoiceItems.invoiceId,
      productId: invoiceItems.productId,
      description: invoiceItems.description,
      quantity: invoiceItems.quantity,
      unitPrice: invoiceItems.unitPrice,
      lineTotal: invoiceItems.lineTotal,
      productName: products.name,
    })
    .from(invoiceItems)
    .leftJoin(products, eq(invoiceItems.productId, products.id))
    .where(eq(invoiceItems.invoiceId, invoiceId));

  return { ...invoice, items };
}

/** Generates the next sequential invoice number for the year, e.g. INV-2026-0001. */
export async function generateInvoiceNumber(businessId: string): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;

  const rows = await db
    .select({ invoiceNumber: invoices.invoiceNumber })
    .from(invoices)
    .where(
      and(
        eq(invoices.businessId, businessId),
        like(invoices.invoiceNumber, `${prefix}%`)
      )
    );

  const maxSeq = rows.reduce((max, row) => {
    const match = row.invoiceNumber.match(/^INV-\d{4}-(\d+)$/);
    if (!match) return max;
    return Math.max(max, parseInt(match[1], 10));
  }, 0);

  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}
