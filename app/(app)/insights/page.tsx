import { redirect } from "next/navigation";
import { InsightsView } from "@/components/insights/insights-view";
import { getInsights } from "@/lib/insights/queries";
import { getActiveBusiness } from "@/lib/business/queries";

export default async function InsightsPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const all = await getInsights(business.id);
  const [latest, ...history] = all;

  return (
    <InsightsView initialLatest={latest ?? null} initialHistory={history} />
  );
}
