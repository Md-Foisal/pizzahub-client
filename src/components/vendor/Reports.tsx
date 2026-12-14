"use client";

import { BarChart3, CheckCircle2, DollarSign, Download, Receipt, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { ChartCard, SimpleBarChart } from "@/components/dashboard/Charts";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard, { StatGridSkeleton } from "@/components/dashboard/StatCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errorMessage } from "@/lib/api";
import { money } from "@/lib/format";

interface Report {
  days: number;
  totals: {
    orders: number;
    accepted: number;
    rejected: number;
    cancelled: number;
    pending: number;
    revenue: number;
    avgOrderValue: number;
    acceptanceRate: number | null;
  };
  byDay: { date: string; orders: number; revenue: number }[];
  topItems: { itemId: string; itemName: string; image: string | null; orders: number; revenue: number }[];
  byWeekday: { day: string; orders: number }[];
}

const RANGES = ["7", "30", "90"];

const revenueConfig = { revenue: { label: "Revenue", color: "var(--chart-1)" } } satisfies ChartConfig;

// "2026-12-14" -> "14 Dec", read as utc so the label matches the server day
function dayLabel(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

// quote a csv cell when it has commas, quotes or line breaks
function cell(value: string | number) {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(report: Report) {
  const lines = [
    "Date,Orders,Revenue",
    ...report.byDay.map((d) => [d.date, d.orders, d.revenue.toFixed(2)].map(cell).join(",")),
    "",
    "Top items",
    "Item,Orders,Revenue",
    ...report.topItems.map((t) => [t.itemName, t.orders, t.revenue.toFixed(2)].map(cell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pizzahub-report-${report.days}d.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [days, setDays] = useState("30");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api<Report>(`/api/vendor/report?days=${days}`, { auth: true })
      .then((r) => {
        if (!alive) return;
        setReport(r);
        setError("");
      })
      .catch((e) => {
        if (!alive) return;
        setError(errorMessage(e));
        toast.error(errorMessage(e));
      });
    // ignore a slow answer for a range the user already left
    return () => {
      alive = false;
    };
  }, [days]);

  // show skeletons while the picked range is still loading
  const loading = !error && (!report || String(report.days) !== days);
  const chartDays = report?.byDay.map((d) => ({ ...d, label: dayLabel(d.date) })) ?? [];

  return (
    <>
      <PageHeader title="Sales Report" text="Orders and revenue for your shop. Revenue counts accepted orders only.">
        <Button variant="outline" className="rounded-full" disabled={loading || !report?.totals.orders} onClick={() => report && downloadCsv(report)}>
          <Download className="size-4" /> Download CSV
        </Button>
      </PageHeader>

      <Tabs value={days} onValueChange={setDays} className="mb-5">
        <TabsList>
          {RANGES.map((r) => (
            <TabsTrigger key={r} value={r}>Last {r} days</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {error && <p className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      {loading ? (
        <>
          <StatGridSkeleton count={4} />
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Skeleton className="h-80 rounded-2xl" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
          <Skeleton className="mt-6 h-64 rounded-2xl" />
        </>
      ) : !report ? null : report.totals.orders === 0 ? (
        <EmptyState icon={BarChart3} title="No orders in this range" text="When customers order your items, sales numbers and charts show up here." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Revenue" value={money(report.totals.revenue)} icon={DollarSign} tone="green" hint={`From ${report.totals.accepted} accepted orders`} />
            <StatCard
              label="Orders"
              value={report.totals.orders}
              icon={ShoppingBag}
              hint={`${report.totals.pending} pending · ${report.totals.rejected} rejected · ${report.totals.cancelled} cancelled`}
            />
            <StatCard label="Avg order value" value={money(report.totals.avgOrderValue)} icon={Receipt} tone="orange" />
            <StatCard label="Acceptance rate" value={report.totals.acceptanceRate === null ? "—" : `${report.totals.acceptanceRate}%`} icon={CheckCircle2} tone="amber" hint="Accepted out of accepted + rejected" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <ChartCard title="Revenue per day" text="Accepted orders, by the day they were placed">
              <ChartContainer config={revenueConfig} className="aspect-auto h-64 w-full">
                <AreaChart data={chartDays} margin={{ left: -4, right: 8 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="revenue" stroke="var(--color-revenue)" strokeWidth={2} fill="url(#revenueFill)" />
                </AreaChart>
              </ChartContainer>
            </ChartCard>
            <ChartCard title="Orders by weekday" text="Which days keep the oven busy">
              <SimpleBarChart data={report.byWeekday} xKey="day" yKey="orders" label="Orders" />
            </ChartCard>
          </div>

          <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-heading text-lg font-semibold">Top items</h2>
            <p className="text-sm text-muted-foreground">Your best sellers in this range</p>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.topItems.map((t) => (
                  <TableRow key={t.itemId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                          {t.image && <Image src={t.image} alt={t.itemName} fill sizes="40px" className="object-cover" />}
                        </div>
                        <span className="font-medium">{t.itemName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{t.orders}</TableCell>
                    <TableCell className="text-right font-medium">{money(t.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </>
  );
}
