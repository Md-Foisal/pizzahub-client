import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// five stars, filled up to the rounded average
export default function RatingStars({ value, count, className }: { value: number; count: number; className?: string }) {
  const filled = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
      <span className="flex" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={cn("size-4", i < filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
        ))}
      </span>
      {count > 0 ? (
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground">{value.toFixed(1)}</span> ({count})
        </span>
      ) : (
        <span className="text-muted-foreground">No reviews yet</span>
      )}
      <span className="sr-only">{count > 0 ? `Rated ${value.toFixed(1)} out of 5` : "Not rated yet"}</span>
    </span>
  );
}
