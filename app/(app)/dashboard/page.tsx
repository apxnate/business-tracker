import { redirect } from "next/navigation";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getDashboardAlerts, getDashboardData } from "@/lib/dashboard/queries";
import { DEFAULT_DASHBOARD_FILTERS } from "@/lib/dashboard/constants";
import { getLatestInsight } from "@/lib/insights/queries";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function DashboardPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const [data, alerts, latestInsight] = await Promise.all([
    getDashboardData(business.id, DEFAULT_DASHBOARD_FILTERS),
    getDashboardAlerts(business.id),
    getLatestInsight(business.id),
  ]);

  return (
    <DashboardView
      initialData={data}
      initialAlerts={alerts}
      latestInsight={latestInsight}
      currency={business.currency}
    />
  );
}
