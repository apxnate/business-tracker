import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { InsightRecord } from "@/lib/insights/queries";

export function LatestInsightCard({
  insight,
}: {
  insight: InsightRecord | null;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4" />
          Latest insight
        </CardTitle>
        <Link
          href="/insights"
          className="text-xs font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {insight ? (
          <p className="line-clamp-3 text-sm">{insight.content.summary}</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            No insights yet.{" "}
            <Link href="/insights" className="underline">
              Generate one
            </Link>
            .
          </p>
        )}
      </CardContent>
    </Card>
  );
}
