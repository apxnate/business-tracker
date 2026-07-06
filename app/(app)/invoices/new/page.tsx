import { redirect } from "next/navigation";
import { NewInvoiceView } from "@/components/invoices/new-invoice-view";
import { getActiveBusiness, getBusinessCustomers } from "@/lib/business/queries";
import { getProducts } from "@/lib/inventory/queries";

export default async function NewInvoicePage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const [customers, products] = await Promise.all([
    getBusinessCustomers(business.id),
    getProducts(business.id),
  ]);

  return (
    <NewInvoiceView
      initialCustomers={customers}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
      }))}
      currency={business.currency}
    />
  );
}
