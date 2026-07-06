import { redirect } from "next/navigation";
import { InvoicesView } from "@/components/invoices/invoices-view";
import { getInvoices } from "@/lib/invoices/queries";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function InvoicesPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const invoices = await getInvoices(business.id, "all");

  return (
    <InvoicesView initialInvoices={invoices} currency={business.currency} />
  );
}
