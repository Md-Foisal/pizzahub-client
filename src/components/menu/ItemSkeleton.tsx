import { Skeleton } from "@/components/ui/skeleton";
import ItemPhoto from "./ItemPhoto";

// same spacing as the real page, so nothing jumps when the item arrives
export default function ItemSkeleton({ id }: { id: string }) {
  return (
    <div className="container-x py-8 md:py-12">
      <Skeleton className="mb-4 h-8 w-32 rounded-full" />
      <div className="grid gap-10 lg:grid-cols-2">
        <ItemPhoto id={id} />
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}
