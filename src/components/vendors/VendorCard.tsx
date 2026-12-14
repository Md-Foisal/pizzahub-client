import { MapPin, Pizza, Star } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/format";
import type { MenuItem } from "@/lib/types";
import RatingStars from "./RatingStars";

export interface Shop {
  _id: string;
  name: string;
  image: string | null;
  isPremium: boolean;
  itemCount: number;
  locations: string[];
  categories: string[];
  ratingAvg: number;
  ratingCount: number;
  joinedAt?: string | null;
}

export type ShopItem = MenuItem & { soldOut?: boolean };

export function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">
      <Star className="size-3 fill-amber-400 text-amber-400" /> Premium
    </span>
  );
}

export default function VendorCard({ shop }: { shop: Shop }) {
  const areas = shop.locations.slice(0, 2).join(", ") + (shop.locations.length > 2 ? ` +${shop.locations.length - 2}` : "");

  return (
    <article className="group flex h-full flex-col rounded-3xl border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start gap-4">
        <Avatar className="size-16 shrink-0 border">
          <AvatarImage src={shop.image || undefined} alt={shop.name} className="object-cover" />
          <AvatarFallback className="bg-secondary font-heading text-lg font-semibold text-primary">{initials(shop.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-heading text-lg font-semibold">{shop.name}</h3>
          <div className="mt-1 h-6">{shop.isPremium && <PremiumBadge />}</div>
        </div>
      </div>

      <RatingStars value={shop.ratingAvg} count={shop.ratingCount} className="mt-4" />

      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <Pizza className="size-4 shrink-0" />
          {shop.itemCount} item{shop.itemCount === 1 ? "" : "s"} on the menu
        </p>
        <p className="flex items-center gap-1.5">
          <MapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{areas || "Area not set"}</span>
        </p>
      </div>

      <div className="mt-auto pt-5">
        <Button asChild className="w-full rounded-full">
          <Link href={`/vendors/${shop._id}`}>Visit shop</Link>
        </Button>
      </div>
    </article>
  );
}

export function VendorCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-4 rounded-3xl border bg-card p-5">
      <div className="flex items-center gap-4">
        <div className="size-16 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="h-9 w-full animate-pulse rounded-full bg-muted" />
    </div>
  );
}
