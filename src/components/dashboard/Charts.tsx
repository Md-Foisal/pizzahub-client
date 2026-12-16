"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export function ChartCard({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

// "2026-12-09" reads as "9 Dec" and "2026-12" as "Dec 2026", other labels pass through
function axisLabel(v: unknown) {
  const s = String(v);
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(s)) return s;
  const day = s.length > 7;
  return new Date(`${day ? s : `${s}-01`}T00:00:00Z`).toLocaleDateString("en-GB", { ...(day ? { day: "numeric" } : { year: "numeric" }), month: "short", timeZone: "UTC" });
}

export function SimpleBarChart({ data, xKey, yKey, label, money }: { data: Record<string, string | number>[]; xKey: string; yKey: string; label: string; money?: boolean }) {
  const config = { [yKey]: { label, color: "var(--chart-1)" } } satisfies ChartConfig;
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ left: -12, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey={xKey} tickLine={false} axisLine={false} tickMargin={8} tickFormatter={axisLabel} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={(v) => (money ? `$${v}` : v)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={axisLabel} />} />
        <Bar dataKey={yKey} fill={`var(--color-${yKey})`} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

export function SimplePieChart({ data, nameKey, valueKey }: { data: Record<string, string | number>[]; nameKey: string; valueKey: string }) {
  const config: ChartConfig = {};
  data.forEach((d, i) => {
    config[String(d[nameKey])] = { label: String(d[nameKey]), color: COLORS[i % COLORS.length] };
  });
  const total = data.reduce((s, d) => s + Number(d[valueKey] || 0), 0);

  if (!total) return <p className="py-16 text-center text-sm text-muted-foreground">Nothing to show yet</p>;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <ChartContainer config={config} className="aspect-square h-52">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey={nameKey} hideLabel />} />
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={50} strokeWidth={4}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={String(d[nameKey])} className="flex items-center gap-2 capitalize">
            <span className="size-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            {String(d[nameKey])} <span className="font-semibold">{d[valueKey]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
