import { Skeleton } from "@/components/ui/skeleton";

/** Root loading state (landing page). Platform pages have their own per-segment skeletons. */
export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="mx-auto flex max-w-[1440px] flex-col gap-6 p-gutter"
    >
      <Skeleton className="h-16 rounded-pill" />
      <Skeleton className="h-[70vh] rounded-shell" />
    </div>
  );
}
