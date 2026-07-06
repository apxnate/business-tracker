import type { businessTypeEnum, categoryKindEnum } from "@/lib/db/schema";

type BusinessType = (typeof businessTypeEnum.enumValues)[number];
type CategoryKind = (typeof categoryKindEnum.enumValues)[number];

export type DefaultCategory = {
  name: string;
  kind: CategoryKind;
  color: string;
};

export const DEFAULT_CATEGORIES: Record<BusinessType, DefaultCategory[]> = {
  retail: [
    { name: "Product Sales", kind: "income", color: "#16a34a" },
    { name: "Other Income", kind: "income", color: "#0ea5e9" },
    { name: "Inventory & COGS", kind: "expense", color: "#f59e0b" },
    { name: "Rent", kind: "expense", color: "#ef4444" },
    { name: "Utilities", kind: "expense", color: "#8b5cf6" },
    { name: "Marketing", kind: "expense", color: "#64748b" },
  ],
  food_beverage: [
    { name: "Food & Beverage Sales", kind: "income", color: "#16a34a" },
    { name: "Catering Income", kind: "income", color: "#0ea5e9" },
    { name: "Ingredients & Supplies", kind: "expense", color: "#f59e0b" },
    { name: "Rent", kind: "expense", color: "#ef4444" },
    { name: "Utilities", kind: "expense", color: "#8b5cf6" },
    { name: "Staff Wages", kind: "expense", color: "#64748b" },
  ],
  services: [
    { name: "Service Fees", kind: "income", color: "#16a34a" },
    { name: "Consulting Income", kind: "income", color: "#0ea5e9" },
    { name: "Software & Tools", kind: "expense", color: "#f59e0b" },
    { name: "Rent", kind: "expense", color: "#ef4444" },
    { name: "Marketing", kind: "expense", color: "#8b5cf6" },
    { name: "Contractor Fees", kind: "expense", color: "#64748b" },
  ],
  ecommerce: [
    { name: "Online Sales", kind: "income", color: "#16a34a" },
    { name: "Shipping Income", kind: "income", color: "#0ea5e9" },
    { name: "Inventory & COGS", kind: "expense", color: "#f59e0b" },
    { name: "Platform Fees", kind: "expense", color: "#ef4444" },
    { name: "Shipping Costs", kind: "expense", color: "#8b5cf6" },
    { name: "Marketing", kind: "expense", color: "#64748b" },
  ],
  other: [
    { name: "Sales Income", kind: "income", color: "#16a34a" },
    { name: "Other Income", kind: "income", color: "#0ea5e9" },
    { name: "Operating Expenses", kind: "expense", color: "#f59e0b" },
    { name: "Rent", kind: "expense", color: "#ef4444" },
    { name: "Utilities", kind: "expense", color: "#8b5cf6" },
    { name: "Miscellaneous", kind: "expense", color: "#64748b" },
  ],
};
