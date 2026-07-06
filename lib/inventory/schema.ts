import { z } from "zod";

export const productFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  sku: z
    .string()
    .max(40, "Keep it under 40 characters")
    .optional()
    .or(z.literal("")),
  price: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((v) => parseFloat(v) >= 0, "Price can't be negative"),
  cost: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((v) => parseFloat(v) >= 0, "Cost can't be negative"),
  stock: z
    .string()
    .regex(/^\d+$/, "Enter a whole number")
    .refine((v) => parseInt(v, 10) >= 0, "Stock can't be negative"),
  lowStockThreshold: z
    .string()
    .regex(/^\d+$/, "Enter a whole number")
    .refine((v) => parseInt(v, 10) >= 0, "Threshold can't be negative"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const stockAdjustmentSchema = z.object({
  direction: z.enum(["add", "subtract"]),
  quantity: z
    .string()
    .regex(/^\d+$/, "Enter a whole number")
    .refine((v) => parseInt(v, 10) > 0, "Quantity must be greater than 0"),
  reason: z.enum(["purchase", "sale", "damage", "correction"]),
  note: z
    .string()
    .max(280, "Keep it under 280 characters")
    .optional()
    .or(z.literal("")),
});

export type StockAdjustmentValues = z.infer<typeof stockAdjustmentSchema>;
