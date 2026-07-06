import { redirect } from "next/navigation";
import { TransactionsView } from "@/components/transactions/transactions-view";
import { queryTransactions, queryTransactionTotals } from "@/lib/transactions/queries";
import { DEFAULT_FILTERS } from "@/lib/transactions/constants";
import { getProducts } from "@/lib/inventory/queries";
import {
  getActiveBusiness,
  getBusinessCategories,
  getBusinessCustomers,
} from "@/lib/business/queries";

export default async function SalesPage() {
  const business = await getActiveBusiness();
  if (!business) redirect("/onboarding");

  const [categories, customers, products, page, totals] = await Promise.all([
    getBusinessCategories(business.id),
    getBusinessCustomers(business.id),
    getProducts(business.id),
    queryTransactions(business.id, DEFAULT_FILTERS, 0),
    queryTransactionTotals(business.id, DEFAULT_FILTERS),
  ]);

  return (
    <TransactionsView
      initialTransactions={page.rows}
      initialHasMore={page.hasMore}
      initialTotals={totals}
      categories={categories}
      customers={customers}
      products={products.map((p) => ({ id: p.id, name: p.name }))}
      currency={business.currency}
    />
  );
}
