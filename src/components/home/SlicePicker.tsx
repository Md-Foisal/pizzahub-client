"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { sliceImages } from "./images";

const R = 100;
const POP = 12;
const IMG = 150;
const href = (c: string) => `/menu?category=${encodeURIComponent(c)}`;

// one wedge per category, 60 degrees each, starting at 12 o'clock
const wedges = CATEGORIES.map((name, i) => {
  const a0 = ((i * 60 - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * 60 - 90) * Math.PI) / 180;
  const mid = (a0 + a1) / 2;
  const p = (a: number) => `${(R * Math.cos(a)).toFixed(3)} ${(R * Math.sin(a)).toFixed(3)}`;
  return {
    name,
    d: `M0 0 L${p(a0)} A${R} ${R} 0 0 1 ${p(a1)} Z`,
    dx: Math.cos(mid) * POP,
    dy: Math.sin(mid) * POP,
    // centre each photo on its own wedge so the slice shows the food, not a corner
    ix: Math.cos(mid) * 52 - IMG / 2,
    iy: Math.sin(mid) * 52 - IMG / 2,
  };
});

export default function SlicePicker({ counts }: { counts: Record<string, number> | null }) {
  const router = useRouter();
  const [active, setActive] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState<number | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  // slowly walk around the pizza while nobody is touching it, and rest once it is scrolled away
  useEffect(() => {
    if (paused || !onScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActive((a) => (a === null ? 0 : (a + 1) % wedges.length)), 2200);
    return () => clearInterval(t);
  }, [paused, onScreen]);

  const current = active === null ? null : wedges[active];
  const count = current && counts ? counts[current.name] ?? 0 : null;

  return (
    <div className="relative mx-auto w-full max-w-[min(100%,30rem)] pb-10">
      <div
        ref={box}
        className="relative aspect-square w-full"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <svg viewBox="-110 -110 220 220" className="size-full overflow-visible" role="group" aria-label="Pizza menu categories">
          <defs>
            {wedges.map((w, i) => (
              <clipPath key={w.name} id={`slice-${i}`}>
                <path d={w.d} />
              </clipPath>
            ))}
          </defs>
          {wedges.map((w, i) => {
            const on = active === i;
            const n = counts?.[w.name];
            return (
              <g
                key={w.name}
                role="link"
                tabIndex={0}
                aria-label={`${w.name}${n !== undefined ? `, ${n} ${n === 1 ? "item" : "items"}` : ""}. Browse this category`}
                className="cursor-pointer outline-none transition-[transform,filter] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{
                  transform: on ? `translate(${w.dx}px, ${w.dy}px)` : undefined,
                  filter: on ? "drop-shadow(0 14px 18px rgb(0 0 0 / 0.25))" : undefined,
                }}
                onMouseEnter={() => setActive(i)}
                onFocus={() => {
                  setActive(i);
                  setFocused(i);
                }}
                onBlur={() => setFocused(null)}
                onClick={() => router.push(href(w.name))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(href(w.name));
                  }
                }}
              >
                <image
                  href={sliceImages[w.name]}
                  x={w.ix}
                  y={w.iy}
                  width={IMG}
                  height={IMG}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#slice-${i})`}
                />
                <path
                  d={w.d}
                  fill="none"
                  className={cn("stroke-background", focused === i && "stroke-primary")}
                  strokeWidth={focused === i ? 3.5 : 5}
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>

        {/* frosted glass middle */}
        <div className="pointer-events-none absolute inset-[33%] grid place-items-center rounded-full bg-card/90 p-2 text-center shadow-[0_20px_40px_-20px_rgb(0_0_0/0.45)] backdrop-blur-md">
          {current ? (
            <Link
              href={href(current.name)}
              tabIndex={-1}
              aria-hidden
              className="pointer-events-auto flex size-full flex-col items-center justify-center rounded-full"
            >
              <small className="text-[10px] text-muted-foreground sm:text-xs">Slice {active! + 1} of 6</small>
              <b className="my-0.5 font-heading text-[13px] leading-tight font-bold sm:text-lg">{current.name}</b>
              <em className="text-[10.5px] font-semibold not-italic text-primary sm:text-[13px]">
                {count === null ? "Browse" : `${count} ${count === 1 ? "item" : "items"} · Browse`} →
              </em>
            </Link>
          ) : (
            <div className="flex flex-col items-center">
              <small className="text-[10px] text-muted-foreground sm:text-xs">Pick a slice</small>
              <b className="my-0.5 font-heading text-[13px] leading-tight font-bold sm:text-lg">Hover the pizza</b>
              <em className="text-[10.5px] font-semibold not-italic text-primary sm:text-[13px]">6 categories inside</em>
            </div>
          )}
        </div>
      </div>
      <p className="absolute inset-x-0 bottom-0 text-center text-xs text-muted-foreground sm:text-sm">
        ↑ every slice is a category, tap one to browse
      </p>
    </div>
  );
}
