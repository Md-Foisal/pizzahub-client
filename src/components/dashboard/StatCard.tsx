import { Skeleton } from "@/components/ui/skeleton";

// one bordered strip, cells split by dashed lines; cells wrap on narrow screens
export function StatRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="-mr-px -mb-px flex flex-wrap">{children}</div>
    </div>
  );
}

export default function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="min-w-36 flex-1 basis-36 border-r border-b border-dashed px-5 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-3xl font-semibold capitalize tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatRowSkeleton() {
  return <Skeleton className="h-36 rounded-xl sm:h-24" />;
}
