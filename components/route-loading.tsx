import { Skeleton } from "@/components/ui/skeleton";

export function RouteLoading() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex h-16 shrink-0 items-center border-b px-4 md:px-6">
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="flex flex-col gap-4 px-4 py-6 md:px-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}
