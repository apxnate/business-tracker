import { z } from "zod";

export const transactionFormSchema = z.object({
  kind: z.enum(["income", "expense"]),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((v) => parseFloat(v) > 0, "Amount must be greater than 0"),
  categoryId: z.string().uuid("Choose a category"),
  description: z
    .string()
    .max(500, "Keep it under 500 characters")
    .optional()
    .or(z.literal("")),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  customerId: z.string().uuid().optional().nullable(),
  productId: z.string().uuid().optional().nullable(),
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;
