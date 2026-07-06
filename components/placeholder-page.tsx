import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Fab } from "@/components/fab";

export function PlaceholderPage({
  title,
  actionLabel,
  actionHref,
  icon: Icon,
}: {
  title: string;
  actionLabel: string;
  actionHref?: string;
  icon: LucideIcon;
}) {
  return (
    <>
      <PageHeader
        title={title}
        actionLabel={actionLabel}
        actionHref={actionHref}
      />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
        <Icon className="size-10 text-muted-foreground" />
        <p className="text-muted-foreground">Coming in Phase X</p>
      </div>
      <Fab label={actionLabel} href={actionHref} />
    </>
  );
}
