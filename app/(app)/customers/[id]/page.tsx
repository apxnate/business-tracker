import { notFound, redirect } from "next/navigation";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import {
  getCustomerDetail,
  getCustomerTimeline,
} from "@/lib/customers/queries";
import { getActiveBusiness, getBusinessCategories } from "@/lib/business/queries";
import { getProducts } from "@/lib/inventory/queries";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const customer = await getCustomerDetail(business.id, id);
  if (!customer) notFound();

  const [timeline, categories, products] = await Promise.all([
    getCustomerTimeline(business.id, id),
    getBusinessCategories(business.id),
    getProducts(business.id),
  ]);

  return (
    <CustomerDetailView
      customer={customer}
      timeline={timeline}
      categories={categories}
      products={products.map((p) => ({ id: p.id, name: p.name }))}
      currency={business.currency}
    />
  );
}
