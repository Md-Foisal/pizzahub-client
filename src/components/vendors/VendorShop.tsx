"use client";

import { CalendarDays, MapPin, Pizza, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import PremiumMark from "@/components/shared/PremiumMark";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import EmptyState from "@/components/shared/EmptyState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ApiError, api, errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import RatingStars from "./RatingStars";
import ShareButton from "./ShareButton";
import { type Shop, type ShopItem } from "./VendorCard";

type Result = { vendor: Shop; items: ShopItem[] };

function memberSince(value?: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export default function VendorShop({ id }: { id: string }) {
  const [data, setData] = useState<Result | null>(null);
  const [error, setError] = useState<{ message: string; missing: boolean } | null>(null);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    let alive = true;
    api<Result>(`/api/vendors/${id}`)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError({ message: errorMessage(e), missing: e instanceof ApiError && e.status === 404 }));
    return () => {
      alive = false;
    };
  }, [id]);

  // pills only for categories this shop actually sells
  const categories = useMemo(() => [...new Set(data?.items.map((i) => i.category) ?? [])].sort(), [data]);
  const items = useMemo(
    () => (data?.items ?? []).filter((i) => category === "all" || i.category === category),
    [data, category],
  );

  if (error?.missing) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="font-heading text-7xl font-semibold text-primary">404</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold">This shop isn&apos;t open here</h1>
        <p className="mt-2 max-w-md text-muted-foreground">The link may be wrong, or the restaurant is no longer on PizzaHub.</p>
        <Button asChild className="mt-7 rounded-full">
          <Link href="/vendors">See all restaurants</Link>
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-x py-14">
        <EmptyState title="Couldn't load this shop" text={error.message} icon={Store} />
      </div>
    );
  }

  const shop = data?.vendor;
  const since = memberSince(shop?.joinedAt);

  return (
    <div className="container-x py-10 md:py-14">
      <section className="relative overflow-hidden rounded-3xl border bg-card p-6 shadow-sm md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-3xl" aria-hidden />
        {shop ? (
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
            <Avatar className="size-24 shrink-0 border-4 border-background shadow-md md:size-28">
              <AvatarImage src={shop.image || undefined} alt={shop.name} className="object-cover" />
              <AvatarFallback className="bg-secondary font-heading text-3xl font-semibold text-primary">{initials(shop.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">{shop.name}</h1>
                {shop.isPremium && <PremiumMark />}
              </div>
              <RatingStars value={shop.ratingAvg} count={shop.ratingCount} className="mt-3" />
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" /> {shop.locations.join(", ") || "Area not set"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Pizza className="size-4" /> {shop.itemCount} item{shop.itemCount === 1 ? "" : "s"}
                </span>
                {since && (
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4" /> Member since {since}
                  </span>
                )}
              </div>
            </div>
            <div className="shrink-0">
              <ShareButton />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <div className="size-24 animate-pulse rounded-full bg-muted md:size-28" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        )}
      </section>

      {categories.length > 1 && (
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2">
          {["all", ...categories].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                category === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
              )}
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {!data && Array.from({ length: 4 }).map((_, i) => <MenuCardSkeleton key={i} />)}
        {items.map((item) => (
          <div key={item._id} className="relative h-full">
            <MenuCard item={item} />
            {item.soldOut && (
              <span className="pointer-events-none absolute left-3 top-12 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                Sold out today
              </span>
            )}
          </div>
        ))}
      </div>

      {data && items.length === 0 && (
        <EmptyState title="Nothing on the menu yet" text="This shop hasn't got any approved items right now. Check back soon." />
      )}
    </div>
  );
}
