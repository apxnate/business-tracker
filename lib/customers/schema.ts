import { z } from "zod";

export const customerFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  email: z
    .string()
    .email("Enter a valid email")
    .max(254)
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .max(30, "Keep it under 30 characters")
    .optional()
    .or(z.literal("")),
  notes: z
    .string()
    .max(1000, "Keep it under 1000 characters")
    .optional()
    .or(z.literal("")),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
