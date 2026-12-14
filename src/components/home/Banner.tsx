"use client";

import { ArrowRight, Store } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import HeroSearch from "./HeroSearch";
import OrderTracker from "./OrderTracker";
import SlicePicker from "./SlicePicker";

type Stats = { counts: Record<string, number>; locations: string[] };

export default function Banner() {
  // null = still loading, false = api didn't answer
  const [stats, setStats] = useState<Stats | null | false>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      api<{ categories: { name: string; count: number }[] }>("/api/menu/categories"),
      api<{ locations: string[] }>("/api/menu/locations").catch(() => ({ locations: [] })),
    ])
      .then(([c, l]) => {
        if (!alive) return;
        setStats({ counts: Object.fromEntries(c.categories.map((x) => [x.name, x.count])), locations: l.locations });
      })
      .catch(() => alive && setStats(false));
    return () => {
      alive = false;
    };
  }, []);

  const counts = stats ? stats.counts : null;
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  const numbers = stats
    ? [
        { label: "Dishes on the menu", value: total },
        { label: "Categories", value: Object.values(stats.counts).filter((n) => n > 0).length },
        { label: "Areas we deliver to", value: stats.locations.length },
      ]
    : [];

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,oklch(0.93_0.07_65),transparent_55%),radial-gradient(ellipse_at_bottom_right,oklch(0.9_0.08_35/.5),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,oklch(0.3_0.06_45),transparent_55%)]">
      <div className="container-x grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <motion.div className="min-w-0" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <span className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-4 py-1.5 text-sm font-medium">
            <span className="size-2 rounded-full bg-primary" /> Fresh from neighbourhood ovens
          </span>
          <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-[4.25rem]">
            Hot &amp; Fresh Pizza <span className="text-primary">Delivered</span> to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Browse menus from pizza shops near you, pick the day you want it and track the order till it reaches your table. No calls, no waiting on hold.
          </p>

          <HeroSearch locations={stats ? stats.locations : []} />

          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" asChild className="h-12 rounded-full px-7 text-base">
              <Link href="/menu">
                Explore Pizza Menu <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 rounded-full px-7 text-base">
              <Link href="/signup">
                <Store className="size-4" /> List your restaurant
              </Link>
            </Button>
          </div>

          {stats !== false && (
            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4" aria-busy={stats === null}>
              {stats === null
                ? Array.from({ length: 3 }).map((_, i) => (
                    <div key={i}>
                      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                      <div className="mt-2 h-7 w-10 animate-pulse rounded bg-muted" />
                    </div>
                  ))
                : numbers.map((n) => (
                    <div key={n.label}>
                      <dt className="text-sm text-muted-foreground">{n.label}</dt>
                      <dd className="font-heading text-2xl font-bold tabular-nums">{n.value}</dd>
                    </div>
                  ))}
            </dl>
          )}
        </motion.div>

        <motion.div
          className="relative mx-auto w-full min-w-0 max-w-lg pt-14 sm:pt-6"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
        >
          <SlicePicker counts={counts} />
          <OrderTracker className="absolute right-0 top-0 z-10 sm:-right-2 lg:-right-6" />
        </motion.div>
      </div>
    </section>
  );
}
