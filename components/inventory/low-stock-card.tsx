import { PackageCheck, TriangleAlert } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLowStockProducts } from "@/lib/inventory/queries";

export async function LowStockCard({ businessId }: { businessId: string }) {
  const products = await getLowStockProducts(businessId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <TriangleAlert className="size-4" />
          Low stock
        </CardTitle>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <PackageCheck className="size-4" />
            All stocked up.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {products.map((product) => (
              <li
                key={product.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate font-medium">{product.name}</span>
                <Badge variant="destructive" className="shrink-0">
                  {product.stock} left
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
