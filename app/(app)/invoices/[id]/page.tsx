import { notFound, redirect } from "next/navigation";
import { InvoiceDetailView } from "@/components/invoices/invoice-detail-view";
import { getInvoiceDetail } from "@/lib/invoices/queries";
import { getActiveBusiness, getBusinessCategories } from "@/lib/business/queries";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const invoice = await getInvoiceDetail(business.id, id);
  if (!invoice) notFound();

  const categories = await getBusinessCategories(business.id);

  return (
    <InvoiceDetailView
      invoice={invoice}
      categories={categories}
      businessName={business.name}
      currency={business.currency}
    />
  );
}
