import { redirect } from "next/navigation";
import { CustomersView } from "@/components/customers/customers-view";
import { getCustomersWithStats } from "@/lib/customers/queries";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function CustomersPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const customers = await getCustomersWithStats(business.id);

  return (
    <CustomersView initialCustomers={customers} currency={business.currency} />
  );
}
