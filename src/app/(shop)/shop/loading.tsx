import { GridSkeleton } from "@/components/product/product-grid";
import { Skeleton } from "@/components/ui/misc";
export default function Loading() {
  return <div className="space-y-4 pt-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-10 w-full" /><GridSkeleton /></div>;
}
