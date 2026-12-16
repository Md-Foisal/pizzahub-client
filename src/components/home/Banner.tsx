"use client";

import { Store } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { SliceIcon } from "@/components/shared/PrintIcons";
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
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,oklch(0.93_0.07_65),transparent_55%),radial-gradient(60%_48%_at_100%_50%,oklch(0.9_0.08_35/.5),transparent)] dark:bg-[radial-gradient(ellipse_at_top_left,oklch(0.3_0.06_45),transparent_55%)]">
      <div className="container-x grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <motion.div className="min-w-0" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <h1 className="font-heading text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl lg:text-[4.25rem]">
            Hot &amp; Fresh Pizza Delivered to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Browse menus from pizza shops near you, pick the day you want it and track the order till it reaches your table. No calls, no waiting on hold.
          </p>

          <HeroSearch locations={stats ? stats.locations : []} />

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="ember" size="lg" asChild className="h-12 gap-2 rounded-full px-7 text-base">
              <Link href="/menu">
                <SliceIcon className="size-5 [--spot:currentColor] transition-[rotate] duration-300 group-hover/button:-rotate-12 motion-reduce:transition-none" /> Explore Pizza Menu
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 rounded-full px-7 text-base">
              <Link href="/signup">
                <Store className="size-4" /> List your restaurant
              </Link>
            </Button>
          </div>

          {stats !== false && (
            <p className="mt-8 min-h-12 text-muted-foreground sm:min-h-6" aria-busy={stats === null}>
              {stats && (
                <>
                  On the menu right now: <b className="font-semibold text-foreground">{total} dishes</b> from kitchens in{" "}
                  <b className="font-semibold text-foreground">{stats.locations.length} areas</b>.
                </>
              )}
            </p>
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
