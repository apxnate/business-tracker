import {
  Banknote,
  Briefcase,
  Building2,
  CreditCard,
  HardHat,
  Home,
  Laptop,
  Megaphone,
  Package,
  ShoppingBag,
  Sparkles,
  Truck,
  UtensilsCrossed,
  Users,
  Zap,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { categoryKindEnum } from "@/lib/db/schema";

type CategoryKind = (typeof categoryKindEnum.enumValues)[number];

const KEYWORD_ICONS: [RegExp, LucideIcon][] = [
  [/sales|revenue/i, ShoppingBag],
  [/catering|food|beverage/i, UtensilsCrossed],
  [/consult/i, Briefcase],
  [/contractor/i, HardHat],
  [/rent/i, Home],
  [/utilit/i, Zap],
  [/wage|payroll|staff/i, Users],
  [/marketing|ad/i, Megaphone],
  [/software|tool|subscription/i, Laptop],
  [/shipping|delivery/i, Truck],
  [/platform|fee/i, CreditCard],
  [/inventory|cogs|supplies|ingredient/i, Package],
  [/other|misc/i, Sparkles],
  [/bank|deposit/i, Banknote],
  [/office|building/i, Building2],
];

export function getCategoryIcon(name: string, kind: CategoryKind): LucideIcon {
  const match = KEYWORD_ICONS.find(([pattern]) => pattern.test(name));
  if (match) return match[1];
  return kind === "income" ? TrendingUp : TrendingDown;
}
