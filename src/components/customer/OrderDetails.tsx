"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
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
import OrderTimeline from "./OrderTimeline";

export default function OrderDetails({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ order: Order }>(`/api/orders/${id}`, { auth: true })
      .then((d) => setOrder(d.order))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  async function cancel() {
    try {
      const d = await api<{ order: Order }>(`/api/orders/${id}/cancel`, { method: "PATCH", auth: true });
      setOrder((o) => (o ? { ...o, status: d.order.status, statusHistory: d.order.statusHistory } : o));
      toast.success("Order cancelled");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) {
    return (
      <EmptyState title="Order not found" text={error}>
        <Button asChild className="rounded-full"><Link href="/dashboard/customer/orders">Back to my orders</Link></Button>
      </EmptyState>
    );
  }
  if (!order) return <Skeleton className="h-96 rounded-2xl" />;

  return (
    <>
      <Button variant="ghost" asChild className="mb-2 -ml-3 rounded-full">
        <Link href="/dashboard/customer/orders"><ArrowLeft className="size-4" /> My orders</Link>
      </Button>
      <PageHeader title={order.item?.itemName || "Order"} text={`Order #${order._id.slice(-6).toUpperCase()}`}>
        <StatusBadge status={order.status} />
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-5 rounded-2xl border bg-card p-5 lg:col-span-3">
          <div className="flex gap-4">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
              {order.item?.images?.[0] && <Image src={order.item.images[0]} alt={order.item.itemName} fill sizes="96px" className="object-cover" />}
            </div>
            <div>
              <p className="font-heading text-xl font-semibold">{order.item?.itemName}</p>
              <p className="text-sm text-muted-foreground">{order.item?.category}</p>
              <p className="mt-1 font-semibold text-primary">
                {money(order.total ?? order.price ?? order.item?.price ?? 0)}
                {order.couponCode && !!order.price && order.total !== undefined && order.total < order.price && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground line-through">{money(order.price)}</span>
                )}
              </p>
            </div>
          </div>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="text-muted-foreground">Shop</dt><dd className="font-medium">{order.vendor?.businessName || order.vendor?.name}</dd></div>
            <div><dt className="text-muted-foreground">Delivery date</dt><dd className="font-medium">{shortDate(order.deliveryDate)}</dd></div>
            <div className="sm:col-span-2"><dt className="text-muted-foreground">Delivery address</dt><dd className="font-medium">{order.deliveryAddress}</dd></div>
            {order.message && <div className="sm:col-span-2"><dt className="text-muted-foreground">Your note</dt><dd className="italic">&ldquo;{order.message}&rdquo;</dd></div>}
            {order.couponCode && (
              <div>
                <dt className="text-muted-foreground">Coupon</dt>
                <dd className="font-medium">
                  <span className="font-mono">{order.couponCode}</span> · {order.discountPercent}% off
                  {order.price !== undefined && order.total !== undefined && ` (saved ${money(order.price - order.total)})`}
                </dd>
              </div>
            )}
            {order.paymentMethod && (
              <div><dt className="text-muted-foreground">Payment</dt><dd className="font-medium">{order.paymentMethod === "cash" ? "Cash on delivery" : "Demo card"}</dd></div>
            )}
            <div><dt className="text-muted-foreground">Requested on</dt><dd className="font-medium">{shortDate(order.createdAt)}</dd></div>
          </dl>
          {["accepted", "rejected", "cancelled"].includes(order.status) && order.item && (
            <Button variant="outline" asChild className="rounded-full">
              <Link href={`/menu/${order.itemId}?again=${order._id}`}><RotateCcw className="size-4" /> Order again</Link>
            </Button>
          )}
          {order.status === "pending" && (
            <ConfirmDialog danger title="Cancel this order?" text="The shop won't make it. This can't be undone." confirmLabel="Cancel order" onConfirm={cancel} trigger={<Button variant="outline" className="rounded-full text-destructive">Cancel order</Button>} />
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5 lg:col-span-2">
          <h2 className="mb-5 font-heading text-lg font-semibold">Order status</h2>
          <OrderTimeline order={order} />
        </div>
      </div>
    </>
  );
}
