"use client";

import { Ban, CheckCircle2, Clock, Pizza, Receipt, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/dashboard/Charts";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard, { StatGridSkeleton } from "@/components/dashboard/StatCard";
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
      <PageHeader title={`Hi ${me.name.split(" ")[0]}, hungry?`} text="Here's how your orders are doing.">
        <Button asChild className="rounded-full"><Link href="/menu"><Pizza className="size-4" /> Order a pizza</Link></Button>
      </PageHeader>
      {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {!stats ? (
        !error && <StatGridSkeleton />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total orders" value={stats.total} icon={Receipt} />
            <StatCard label="Pending" value={stats.pending} icon={Clock} tone="amber" />
            <StatCard label="Accepted" value={stats.accepted} icon={CheckCircle2} tone="green" />
            <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="orange" hint={stats.cancelled ? `${stats.cancelled} cancelled by you` : undefined} />
          </div>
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
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
              <Ban className="size-5" /> No orders yet. Browse the menu and place your first one!
            </div>
          )}
        </>
      )}
    </>
  );
}
