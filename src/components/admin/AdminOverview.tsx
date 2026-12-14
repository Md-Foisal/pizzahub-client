"use client";

import { ClipboardCheck, CreditCard, Pizza, Store, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/components/dashboard/Charts";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard, { StatGridSkeleton } from "@/components/dashboard/StatCard";
import { api, errorMessage } from "@/lib/api";
import { money } from "@/lib/format";

interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalItems: number;
  pendingItems: number;
  totalTransactions: number;
  revenue: number;
  usersByRole: { role: string; count: number }[];
  itemsByStatus: { status: string; count: number }[];
  revenueLast6Months: { month: string; amount: number }[];
}

export default function AdminOverview() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminStats>("/api/admin/stats", { auth: true })
      .then(setStats)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  return (
    <>
      <PageHeader title="Admin overview" text="What's happening across PizzaHub." />
      {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {!stats ? (
        !error && <StatGridSkeleton count={6} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Registered users" value={stats.totalUsers} icon={Users} />
            <StatCard label="Vendors" value={stats.totalVendors} icon={Store} tone="orange" />
            <StatCard label="Customers" value={stats.totalCustomers} icon={UserRound} tone="green" />
            <StatCard label="Menu items" value={stats.totalItems} icon={Pizza} />
            <StatCard label="Pending items" value={stats.pendingItems} icon={ClipboardCheck} tone="amber" hint="Waiting for review" />
            <StatCard label="Transactions" value={stats.totalTransactions} icon={CreditCard} tone="green" hint={`${money(stats.revenue)} earned`} />
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-3">
              <ChartCard title="Subscription revenue" text="Paid premium plans, last 6 months">
                <SimpleBarChart data={stats.revenueLast6Months} xKey="month" yKey="amount" label="Revenue" money />
              </ChartCard>
            </div>
            <ChartCard title="Users by role">
              <SimplePieChart data={stats.usersByRole} nameKey="role" valueKey="count" />
            </ChartCard>
            <div className="xl:col-span-2">
              <ChartCard title="Menu items by status">
                <SimplePieChart data={stats.itemsByStatus} nameKey="status" valueKey="count" />
              </ChartCard>
            </div>
          </div>
        </>
      )}
    </>
  );
}
