"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import EmptyState from "@/components/shared/EmptyState";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import type { MenuItem } from "@/lib/types";

export default function FeaturedItems() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ items: MenuItem[] }>("/api/menu/featured")
      .then((d) => setItems(d.items))
      .catch((e) => {
        setError(errorMessage(e));
        setItems([]);
      });
  }, []);

  return (
    <section className="container-x py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow="Featured" title="Out of the oven this week" text="Hand picked pies from our partner kitchens. Premium shops show up first." />
        <Button variant="outline" asChild className="rounded-full">
          <Link href="/menu">
            See full menu <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items === null && Array.from({ length: 8 }).map((_, i) => <MenuCardSkeleton key={i} />)}
        {items?.map((item, i) => (
          <Reveal key={item._id} delay={(i % 4) * 0.06} className="h-full">
            <MenuCard item={item} />
          </Reveal>
        ))}
      </div>

      {items?.length === 0 && (
        <EmptyState title="No featured pies yet" text={error || "Kitchens are still adding their menus. Check back soon."} />
      )}
    </section>
  );
}
