import { redirect } from "next/navigation";
import { InventoryView } from "@/components/inventory/inventory-view";
import { getProducts } from "@/lib/inventory/queries";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function InventoryPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const products = await getProducts(business.id);

  return (
    <InventoryView initialProducts={products} currency={business.currency} />
  );
}
