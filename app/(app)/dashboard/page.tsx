import { redirect } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { DashboardSummary } from "@/components/transactions/dashboard-summary";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function DashboardPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  return (
    <>
      <PageHeader title="Dashboard" actionLabel="New Sale" actionHref="/sales" />
      <div className="flex flex-col gap-6 px-4 py-6 md:px-6">
        <DashboardSummary businessId={business.id} currency={business.currency} />
        <p className="text-center text-sm text-muted-foreground">
          More coming in Phase X
        </p>
      </div>
    </>
  );
}
