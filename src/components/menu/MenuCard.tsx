import { MapPin, Star } from "lucide-react";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";
import FavoriteButton from "./FavoriteButton";
import ItemLink from "./ItemLink";

export default function MenuCard({ item }: { item: MenuItem }) {
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local kitchen";

  return (
    <article data-card={item._id} className="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div data-photo className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.images?.[0] && (
          <Image
            src={item.images[0]}
            alt={item.itemName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-105",
              item.soldOut && "opacity-80 grayscale-[60%]",
            )}
          />
        )}
        {item.soldOut && (
          <span className="absolute bottom-3 left-3 rounded-full bg-stone-900/85 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Sold out today
          </span>
        )}
        <Badge className="absolute left-3 top-3 bg-background/90 text-foreground hover:bg-background/90">{item.category}</Badge>
        {item.vendor?.isPremium && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-stone-900 shadow-sm">
            <Star className="size-3 fill-amber-400 text-amber-400" /> Premium
          </span>
        )}
        <FavoriteButton itemId={item._id} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-heading text-lg font-semibold">{item.itemName}</h3>
          <span className="shrink-0 font-semibold text-primary">{money(item.price)}</span>
        </div>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{item.location}</span>
        </p>

        <div className="flex items-center gap-2 text-sm">
          <Avatar className="size-6">
            <AvatarImage src={item.vendor?.image || undefined} alt={vendorName} />
            <AvatarFallback className="text-[10px]">{initials(vendorName)}</AvatarFallback>
          </Avatar>
          <span className="line-clamp-1 text-muted-foreground">{vendorName}</span>
        </div>

        <Button asChild className="mt-auto w-full rounded-full">
          <ItemLink item={item}>View Details</ItemLink>
        </Button>
      </div>
    </article>
  );
}

export function MenuCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  );
}
