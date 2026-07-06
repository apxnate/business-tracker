"use server";

import { getActiveBusiness } from "@/lib/business/queries";
import { getDashboardAlerts, getDashboardData } from "./queries";
import type { DashboardFilters } from "./constants";

async function requireActiveBusiness() {
  const business = await getActiveBusiness();
  if (!business) throw new Error("No active business selected.");
  return business;
}

export async function fetchDashboardData(filters: DashboardFilters) {
  const business = await requireActiveBusiness();
  return getDashboardData(business.id, filters);
}

export async function fetchDashboardAlerts() {
  const business = await requireActiveBusiness();
  return getDashboardAlerts(business.id);
}
