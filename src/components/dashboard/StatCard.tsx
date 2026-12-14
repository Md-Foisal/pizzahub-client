import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function StatCard({ label, value, icon: Icon, hint, tone = "primary" }: { label: string; value: React.ReactNode; icon: LucideIcon; hint?: string; tone?: "primary" | "orange" | "green" | "amber" }) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    green: "bg-green-600/10 text-green-700 dark:text-green-400",
    amber: "bg-amber-400/15 text-amber-700 dark:text-amber-300",
  };
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn("grid size-10 place-items-center rounded-xl", tones[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 font-heading text-3xl font-semibold capitalize">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-32 rounded-2xl" />
      ))}
    </div>
  );
}
