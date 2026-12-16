"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/dashboard/Charts";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard, { StatRowSkeleton, StatRow } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";

interface CustomerStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  ordersLast7Days: { date: string; count: number }[];
}

export default function CustomerOverview() {
  const { me } = useDashboardMe();
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<CustomerStats>("/api/customer/stats", { auth: true })
      .then(setStats)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  return (
    <>
      <PageHeader title={`Hello, ${me.name.split(" ")[0]}`} text="Your orders at a glance.">
        <Button asChild className="rounded-full"><Link href="/menu">Order a pizza</Link></Button>
      </PageHeader>
      {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {!stats ? (
        !error && <StatRowSkeleton />
      ) : (
        <>
          <StatRow>
            <StatCard label="Total orders" value={stats.total} />
            <StatCard label="Pending" value={stats.pending} />
            <StatCard label="Accepted" value={stats.accepted} />
            <StatCard label="Rejected" value={stats.rejected} hint={stats.cancelled ? `${stats.cancelled} cancelled by you` : undefined} />
          </StatRow>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Your orders this week" text="Orders placed per day">
              <SimpleBarChart data={stats.ordersLast7Days} xKey="date" yKey="count" label="Orders" />
            </ChartCard>
            <ChartCard title="Order status split">
              <SimplePieChart
                data={[
                  { status: "pending", count: stats.pending },
                  { status: "accepted", count: stats.accepted },
                  { status: "rejected", count: stats.rejected },
                  { status: "cancelled", count: stats.cancelled },
                ].filter((d) => d.count > 0)}
                nameKey="status"
                valueKey="count"
              />
            </ChartCard>
          </div>
          {stats.total === 0 && (
            <div className="mt-6 rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
              No orders yet. Browse the menu to place your first.
            </div>
          )}
        </>
      )}
    </>
  );
}
