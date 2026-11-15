import { Skeleton } from "@/components/ui/skeleton";

/** Generic route-segment loading state that mirrors the page grid. */
export function PageSkeleton({
  variant = "dashboard",
}: {
  variant?: "dashboard" | "split" | "table";
}) {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-12 w-2/3 max-w-md rounded-control" />
        <Skeleton className="h-4 w-full max-w-xl rounded-pill" />
      </div>
      {variant === "dashboard" && <Skeleton className="h-36 rounded-card" />}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Skeleton className="h-[380px] rounded-card lg:col-span-8" />
        <Skeleton className="h-[380px] rounded-card lg:col-span-4" />
        {variant !== "split" && (
          <>
            <Skeleton className="h-[300px] rounded-card lg:col-span-6" />
            <Skeleton className="h-[300px] rounded-card lg:col-span-6" />
          </>
        )}
      </div>
    </div>
  );
}
