"use client";

import { Eye, MapPin, RotateCcw, TicketPercent, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import type { Order } from "@/lib/types";

// finished orders can be placed again with the same details
const canReorder = (o: Order) => ["accepted", "rejected", "cancelled"].includes(o.status) && !!o.item;

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api<{ orders: Order[] }>("/api/orders/mine", { auth: true })
      .then((d) => setOrders(d.orders))
      .catch((e) => {
        toast.error(errorMessage(e));
        setOrders([]);
      });
  }, []);

  async function cancel(order: Order) {
    try {
      const d = await api<{ order: Order }>(`/api/orders/${order._id}/cancel`, { method: "PATCH", auth: true });
      setOrders((list) => list?.map((o) => (o._id === order._id ? { ...o, status: d.order.status, statusHistory: d.order.statusHistory } : o)) || null);
      toast.success("Order cancelled");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="My Orders" text="Track every order. You can cancel while it's still pending." />
      {orders === null ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" text="Find a pizza you like and order it for any day.">
          <Button asChild className="rounded-full"><Link href="/menu">Browse menu</Link></Button>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <article key={o._id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center">
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28 sm:aspect-auto">
                {o.item?.images?.[0] && <Image src={o.item.images[0]} alt={o.item.itemName} fill sizes="112px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-lg font-semibold">{o.item?.itemName || "Item removed"}</h3>
                  <StatusBadge status={o.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  from {o.vendor?.businessName || o.vendor?.name || "a vendor"} · {money(o.total ?? o.price ?? o.item?.price ?? 0)}
                  {o.couponCode && !!o.price && o.total !== undefined && o.total < o.price && (
                    <span className="ml-1 line-through">{money(o.price)}</span>
                  )}
                </p>
                {o.couponCode && (
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400">
                    <TicketPercent className="size-3.5" /> {o.couponCode} · {o.discountPercent}% off
                  </p>
                )}
                <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  <p><span className="text-muted-foreground">Delivery:</span> {shortDate(o.deliveryDate)}</p>
                  <p><span className="text-muted-foreground">Requested:</span> {shortDate(o.createdAt)}</p>
                  {o.paymentMethod && (
                    <p className="sm:col-span-2"><span className="text-muted-foreground">Payment:</span> {o.paymentMethod === "cash" ? "Cash on delivery" : "Demo card"}</p>
                  )}
                  <p className="flex items-center gap-1 sm:col-span-2"><MapPin className="size-3.5 text-muted-foreground" /> {o.deliveryAddress}</p>
                </div>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <Button variant="outline" size="sm" asChild className="rounded-full">
                  <Link href={`/dashboard/customer/orders/${o._id}`}><Eye className="size-4" /> Details</Link>
                </Button>
                {canReorder(o) && (
                  <Button variant="outline" size="sm" asChild className="rounded-full">
                    <Link href={`/menu/${o.itemId}?again=${o._id}`}><RotateCcw className="size-4" /> Order again</Link>
                  </Button>
                )}
                {o.status === "pending" && (
                  <ConfirmDialog
                    danger
                    title="Cancel this order?"
                    text="The shop won't make it. This can't be undone."
                    confirmLabel="Cancel order"
                    onConfirm={() => cancel(o)}
                    trigger={<Button variant="ghost" size="sm" className="rounded-full text-destructive"><XCircle className="size-4" /> Cancel</Button>}
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
