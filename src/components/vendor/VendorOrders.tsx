"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/shared/EmptyState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errorMessage } from "@/lib/api";
import { initials, money, shortDate } from "@/lib/format";
import type { Order } from "@/lib/types";
import { refreshPendingOrders } from "@/components/vendor/usePendingOrders";

const FILTERS = ["all", "pending", "accepted", "rejected", "cancelled"];

export default function VendorOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api<{ orders: Order[] }>("/api/vendor/orders", { auth: true })
      .then((d) => setOrders(d.orders))
      .catch((e) => {
        toast.error(errorMessage(e));
        setOrders([]);
      });
  }, []);

  async function decide(order: Order, status: "accepted" | "rejected") {
    try {
      const d = await api<{ order: Order }>(`/api/vendor/orders/${order._id}`, { method: "PATCH", body: { status }, auth: true });
      setOrders((list) => list?.map((o) => (o._id === order._id ? { ...o, ...d.order, item: o.item, customer: o.customer } : o)) || null);
      toast.success(status === "accepted" ? "Order accepted" : "Order rejected");
      refreshPendingOrders();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  const shown = orders?.filter((o) => filter === "all" || o.status === filter) || [];

  return (
    <>
      <PageHeader title="Customer Orders" text="Accept or reject new orders. A decision can't be changed later." />
      <Tabs value={filter} onValueChange={setFilter} className="mb-5">
        <TabsList className="flex-wrap group-data-horizontal/tabs:h-auto">
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="capitalize">
              {f}
              {orders && f !== "all" && <span className="ml-1 text-xs text-muted-foreground">({orders.filter((o) => o.status === f).length})</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {orders === null ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
      ) : shown.length === 0 ? (
        <EmptyState title="No orders here" text="When customers order your items they'll show up here." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {shown.map((o) => (
            <article key={o._id} className="flex flex-col rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-lg font-semibold">{o.item?.itemName || "Deleted item"}</p>
                  <p className="text-sm text-muted-foreground">{money(o.total ?? o.price ?? o.item?.price ?? 0)} · ordered {shortDate(o.createdAt)}</p>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarImage src={o.customer?.image || undefined} alt={o.customer?.name} />
                  <AvatarFallback>{initials(o.customer?.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 text-sm">
                  <p className="font-medium">{o.customer?.name}</p>
                  <p className="truncate text-muted-foreground">{o.customer?.email}</p>
                </div>
              </div>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Delivery date</dt><dd className="font-medium">{shortDate(o.deliveryDate)}</dd></div>
                <div><dt className="text-muted-foreground">Address</dt><dd className="font-medium">{o.deliveryAddress}</dd></div>
                {o.paymentMethod && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Payment</dt>
                    <dd className="font-medium">
                      {o.paymentMethod === "card" ? "Demo card" : "Cash on delivery"}
                      {/* with a coupon this is less than the menu price, so say what to take at the door */}
                      {o.paymentMethod === "cash" && ["pending", "accepted"].includes(o.status) && `, collect ${money(o.total ?? o.price ?? 0)}`}
                    </dd>
                  </div>
                )}
                {o.message && <div className="sm:col-span-2"><dt className="text-muted-foreground">Customer message</dt><dd className="italic">&ldquo;{o.message}&rdquo;</dd></div>}
              </dl>
              {o.status === "pending" && (
                <div className="mt-5 flex gap-2">
                  <ConfirmDialog title="Accept this order?" text="The customer will see it as accepted. You can't undo this." confirmLabel="Accept" onConfirm={() => decide(o, "accepted")} trigger={<Button className="flex-1 rounded-full"><Check className="size-4" /> Accept</Button>} />
                  <ConfirmDialog danger title="Reject this order?" text="The customer will see it as rejected. You can't undo this." confirmLabel="Reject" onConfirm={() => decide(o, "rejected")} trigger={<Button variant="outline" className="flex-1 rounded-full"><X className="size-4" /> Reject</Button>} />
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
