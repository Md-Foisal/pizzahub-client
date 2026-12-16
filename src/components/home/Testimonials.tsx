"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { api } from "@/lib/api";
import { shortDate } from "@/lib/format";
import type { MenuItem, Review } from "@/lib/types";

type Slip = Review & { item: MenuItem };

// the latest review of three different dishes, straight from the menu. low ratings show up too
async function latestReviews() {
  const { items } = await api<{ items: MenuItem[] }>("/api/menu/featured");
  const rated = items.filter((i) => i.ratingCount).slice(0, 3);
  const lists = await Promise.all(
    rated.map((item) => api<{ reviews: Review[] }>(`/api/reviews/${item._id}`).then((d) => d.reviews.filter((r) => r.comment).slice(0, 1).map((r) => ({ ...r, item })))),
  );
  return lists.flat();
}

// every slip gets its own draught, so they never move together
const DRAUGHTS: (React.CSSProperties & Record<`--${string}`, string>)[] = [
  { "--swing": "1.5deg", "--pace": "9s", "--since": "-2s" },
  { "--swing": "-1.2deg", "--pace": "11.5s", "--since": "-7s" },
  { "--swing": "1.6deg", "--pace": "10.2s", "--since": "-4.5s" },
];

export default function Testimonials() {
  const [slips, setSlips] = useState<Slip[] | null>(null);
  const box = useRef<HTMLElement>(null);

  // last section of the page, so it waits until someone scrolls near it
  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        latestReviews().then(setSlips).catch(() => setSlips([]));
      },
      { rootMargin: "600px" },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  if (slips?.length === 0) return null;

  return (
    <section ref={box} className="container-x py-16 md:py-20">
      <SectionHeading title="What people said" text="The latest reviews from the menu." />
      {/* order rail above the counter, the slips hang from it */}
      <div className="relative z-10 mt-8 h-3 rounded-full bg-[linear-gradient(180deg,#B9AE9C,#EFE9DC_35%,#8B8172)] shadow-sm" />
      <div className="relative -mt-2 grid min-h-56 items-start gap-x-6 gap-y-5 px-2 sm:px-5 md:grid-cols-3">
        {slips?.map((r, i) => (
          <Reveal key={r._id} delay={i * 0.08} className="relative">
            <span aria-hidden className="slip-clip" />
            <figure className="slip sway px-6 pt-8 pb-8" style={DRAUGHTS[i % DRAUGHTS.length]}>
              <Link href={`/menu/${r.item._id}`} className="font-heading text-lg leading-snug font-bold underline-offset-4 hover:underline">
                {r.item.itemName}
              </Link>
              <p className="text-sm">{r.rating} out of 5</p>
              <blockquote className="mt-4 border-t-2 border-dashed border-[#2b211b]/25 pt-4 leading-relaxed">{r.comment}</blockquote>
              <figcaption className="mt-4 text-sm opacity-80">
                {r.name}, {shortDate(r.createdAt)}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
