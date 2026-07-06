import { z } from "zod";

export const invoiceLineItemSchema = z.object({
  productId: z.string().uuid().optional().nullable(),
  description: z.string().min(1, "Description is required").max(500),
  quantity: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid quantity")
    .refine((v) => parseFloat(v) > 0, "Quantity must be greater than 0"),
  unitPrice: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((v) => parseFloat(v) >= 0, "Price can't be negative"),
});

export const invoiceFormSchema = z.object({
  customerId: z.string().uuid("Choose a customer"),
  issuedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  taxPercent: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid percentage")
    .refine((v) => parseFloat(v) >= 0, "Can't be negative"),
  items: z.array(invoiceLineItemSchema).min(1, "Add at least one line item"),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;
export type InvoiceLineItemValues = z.infer<typeof invoiceLineItemSchema>;

export const markPaidSchema = z.object({
  categoryId: z.string().uuid("Choose a category"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
});

export type MarkPaidValues = z.infer<typeof markPaidSchema>;
