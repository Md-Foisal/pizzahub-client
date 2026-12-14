"use client";

import { ArrowLeft, Crown, MapPin, ShoppingBag, Star, Tag } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/EmptyState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { initials, money, shortDate } from "@/lib/format";
import type { MenuItem, Order } from "@/lib/types";
import ItemGallery from "./ItemGallery";
import OrderDialog from "./OrderDialog";
import FavoriteButton from "@/components/menu/FavoriteButton";
import Reviews from "./Reviews";

export default function ItemDetails({ id }: { id: string }) {
  const { data: session, isPending: sessionLoading } = useSession();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState<{ deliveryAddress: string; message: string } | null>(null);
  const againDone = useRef(false);

  useEffect(() => {
    api<{ item: MenuItem }>(`/api/menu/${id}`)
      .then((d) => setItem(d.item))
      .catch((e) => setError(e instanceof ApiError ? e : new ApiError("Something went wrong", 500)));
  }, [id]);

  const user = session?.user as { id: string; role?: string } | undefined;
  const soldOut = !!item?.soldOut;

  // "order again": ?again=<orderId> opens the dialog with that order's address and note
  useEffect(() => {
    if (againDone.current || sessionLoading || !item || user?.role !== "customer" || item.soldOut) return;
    const againId = new URLSearchParams(window.location.search).get("again");
    if (!againId) return;
    againDone.current = true;
    api<{ order: Order }>(`/api/orders/${againId}`, { auth: true })
      .then(({ order }) => {
        if (order.itemId !== item._id) return;
        setPrefill({ deliveryAddress: order.deliveryAddress, message: order.message ?? "" });
        setOpen(true);
      })
      .catch(() => {
        // old order not found, they can still order normally
      });
  }, [sessionLoading, item, user?.role]);

  function startOrder() {
    // session still loading, don't tell a signed in user to sign in
    if (sessionLoading) return;
    if (!user) return toast.error("Please sign in to order");
    if (user.role === "admin") return toast.error("Admins can't place customer orders");
    if (user.role === "vendor") {
      return toast.error(item?.vendorId === user.id ? "You can't order your own item" : "Ordering is only for customer accounts");
    }
    if (soldOut) return toast.error("This item is sold out for today");
    setOpen(true);
  }

  if (error) {
    const missing = error.status === 404 || error.status === 400;
    return (
      <div className="container-x py-16">
        <EmptyState
          title={missing ? "We couldn't find that pizza" : "Something went wrong"}
          text={missing ? "The link might be wrong, or the item isn't on the menu anymore." : error.message}
        >
          <Button asChild className="rounded-full"><Link href="/menu">Back to menu</Link></Button>
        </EmptyState>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container-x grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-40 rounded-full" />
        </div>
      </div>
    );
  }

  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local kitchen";

  return (
    <div className="container-x py-8 md:py-12">
      <Button variant="ghost" asChild className="mb-4 -ml-3 rounded-full">
        <Link href="/menu"><ArrowLeft className="size-4" /> Back to menu</Link>
      </Button>
      <div className="grid gap-10 lg:grid-cols-2">
        <ItemGallery images={item.images} name={item.itemName} />

        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1"><Tag className="size-3" /> {item.category}</Badge>
            {item.vendor?.isPremium && (
              <Badge className="gap-1 bg-amber-400 text-amber-950 hover:bg-amber-400"><Crown className="size-3" /> Premium shop</Badge>
            )}
          </div>
          <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight">{item.itemName}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="font-heading text-3xl font-semibold text-primary">{money(item.price)}</p>
            {!!item.ratingCount && (
              <a href="#reviews" className="flex items-center gap-1 text-sm font-medium hover:underline">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                {(item.ratingAvg ?? 0).toFixed(1)}
                <span className="text-muted-foreground">
                  · {item.ratingCount} review{item.ratingCount === 1 ? "" : "s"}
                </span>
              </a>
            )}
          </div>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-muted-foreground">{item.description}</p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border bg-card p-4">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Location</dt>
              <dd className="mt-1 flex items-center gap-1.5 font-medium"><MapPin className="size-4 text-primary" /> {item.location}</dd>
            </div>
            <div className="rounded-2xl border bg-card p-4">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">On the menu since</dt>
              <dd className="mt-1 font-medium">{shortDate(item.createdAt)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-card p-4">
            <Avatar className="size-12">
              <AvatarImage src={item.vendor?.image || undefined} alt={vendorName} />
              <AvatarFallback>{initials(vendorName)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Made by</p>
              <p className="font-semibold">{vendorName}</p>
              {item.vendor?.businessName && <p className="text-sm text-muted-foreground">Owner: {item.vendor.name}</p>}
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3">
          <Button size="lg" className="h-12 flex-1 rounded-full text-base sm:flex-none sm:px-10" onClick={startOrder} disabled={soldOut}>
            <ShoppingBag className="size-5" /> {soldOut ? "Sold out today" : "Order now"}
          </Button>
            <FavoriteButton itemId={item._id} className="relative size-12 border bg-card shadow-sm" />
          </div>
          {soldOut && (
            <p className="mt-3 text-sm font-medium text-destructive">This item is sold out for today. Check back tomorrow!</p>
          )}
          {user && user.role !== "customer" && (
            <p className="mt-3 text-sm text-muted-foreground">Ordering works from customer accounts only.</p>
          )}
        </div>
      </div>

      <Reviews
        itemId={item._id}
        onRatingChange={(ratingAvg, ratingCount) => setItem((cur) => (cur ? { ...cur, ratingAvg, ratingCount } : cur))}
      />

      {/* key resets the form once the past order arrives */}
      <OrderDialog key={prefill ? "again" : "new"} item={item} open={open} onOpenChange={setOpen} initial={prefill ?? undefined} />
    </div>
  );
}
