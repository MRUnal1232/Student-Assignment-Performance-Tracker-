import { SkeletonCards, SkeletonList } from "@/components/ui";

// Shown instantly while the next page is being prepared, so clicks feel responsive.
export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="skeleton h-8 w-64" />
        <div className="skeleton h-4 w-80" />
      </div>
      <SkeletonCards />
      <SkeletonList />
    </div>
  );
}
