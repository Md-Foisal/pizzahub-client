"use client";

import { CheckCircle2, ClipboardList, Crown, Pizza, PlusCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/dashboard/Charts";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard, { StatGridSkeleton } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { shortDate } from "@/lib/format";

interface VendorStats {
  totalItems: number;
  activeItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  plan: string;
  expiresAt?: string | null;
  itemsByStatus: { status: string; count: number }[];
  ordersLast7Days: { date: string; count: number }[];
}

export default function VendorOverview() {
  const { me } = useDashboardMe();
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<VendorStats>("/api/vendor/stats", { auth: true })
      .then(setStats)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  return (
    <>
      <PageHeader title={`Hey ${me.name.split(" ")[0]}, here's your shop`} text="Quick look at your menu and orders.">
        <Button asChild className="rounded-full">
          <Link href="/dashboard/vendor/items/new"><PlusCircle className="size-4" /> Add Menu Item</Link>
        </Button>
      </PageHeader>

      {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      {!stats ? (
        !error && <StatGridSkeleton count={5} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total menu items" value={stats.totalItems} icon={Pizza} />
            <StatCard label="Active items" value={stats.activeItems} icon={CheckCircle2} tone="green" hint={stats.plan === "premium" ? "Unlimited on Premium" : `${stats.activeItems}/3 on Free plan`} />
            <StatCard label="Pending orders" value={stats.pendingOrders} icon={ClipboardList} tone="orange" />
            <StatCard label="Accepted orders" value={stats.acceptedOrders} icon={CheckCircle2} tone="green" />
            <StatCard label="Current plan" value={stats.plan} icon={Crown} tone="amber" hint={stats.plan === "premium" && stats.expiresAt ? `Renews ${shortDate(stats.expiresAt)}` : "Upgrade for unlimited items"} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Orders in the last 7 days" text="New orders per day">
              <SimpleBarChart data={stats.ordersLast7Days} xKey="date" yKey="count" label="Orders" />
            </ChartCard>
            <ChartCard title="Menu items by status" text="Pending items wait for an admin">
              <SimplePieChart data={stats.itemsByStatus} nameKey="status" valueKey="count" />
            </ChartCard>
          </div>
        </>
      )}
    </>
  );
}
