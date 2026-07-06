import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { markAllOverdueInvoices } from "@/lib/invoices/queries";
import { getAllLowStockProducts } from "@/lib/inventory/queries";
import { businessCacheTag } from "@/lib/cache";

/**
 * Daily maintenance cron (see vercel.json). Marks overdue invoices and
 * reports low-stock products across every business.
 *
 * Note on "browser notifications": a cron job runs on the server with no
 * browser/user session, so it cannot call the Notification API directly —
 * that API only exists in a page's own browser context. Low stock is
 * already surfaced in-app (dashboard alerts, /inventory) the next time the
 * business owner opens the app; this endpoint just recomputes it here and
 * returns the summary so it's available for logging/monitoring. Real push
 * notifications while the app is closed would need a Service Worker + Web
 * Push subscription (VAPID keys, a stored subscription per user) — none of
 * that infrastructure exists in this codebase yet.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const affectedBusinessIds = await markAllOverdueInvoices();
  for (const businessId of affectedBusinessIds) {
    revalidateTag(businessCacheTag(businessId));
  }

  const lowStockProducts = await getAllLowStockProducts();
  const lowStockByBusiness = lowStockProducts.reduce<Record<string, number>>(
    (acc, product) => {
      acc[product.businessId] = (acc[product.businessId] ?? 0) + 1;
      return acc;
    },
    {}
  );

  return NextResponse.json({
    ranAt: new Date().toISOString(),
    overdueInvoices: { businessesUpdated: affectedBusinessIds.length },
    lowStock: {
      totalProducts: lowStockProducts.length,
      byBusiness: lowStockByBusiness,
    },
  });
}
