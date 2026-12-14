import Link from "next/link";
import { cn } from "@/lib/utils";

// little pizza slice mark + wordmark
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-8", className)}>
      <path d="M16 3 L29 27 Q16 31 3 27 Z" fill="oklch(0.83 0.14 85)" />
      <path d="M3 27 Q16 31 29 27 L27.4 24 Q16 27.5 4.6 24 Z" fill="oklch(0.62 0.12 55)" />
      <circle cx="15" cy="13" r="2.2" fill="oklch(0.58 0.2 30)" />
      <circle cx="11" cy="20" r="2.4" fill="oklch(0.58 0.2 30)" />
      <circle cx="19.5" cy="19.5" r="2.1" fill="oklch(0.58 0.2 30)" />
      <circle cx="17" cy="24" r="1.1" fill="oklch(0.6 0.12 145)" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)} aria-label="PizzaHub home">
      <LogoMark />
      <span className="font-heading text-2xl font-semibold tracking-tight">
        Pizza<span className="text-primary">Hub</span>
      </span>
    </Link>
  );
}
