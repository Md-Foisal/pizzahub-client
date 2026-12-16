"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

// soft orange halo that breathes with the flicker
const GLOW = [
  "0 0 12px 2px #F9731659, 0 1px 3px 0px #0000004d",
  "0 0 18px 4px #F9731680, 0 1px 3px 0px #0000004d",
  "0 0 10px 1px #F973164d, 0 1px 3px 0px #0000004d",
  "0 0 12px 2px #F9731659, 0 1px 3px 0px #0000004d",
];

const noop = () => () => {};
type Anim = "blow" | "light" | null;

const box = "relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full";

const CANDLE = "https://images.unsplash.com/photo-1737999320090-ed51a9c00ab5?auto=format&w=160&q=80";
// the same candle cut out of that photo, flame removed. same crop, so it sits in the same spot
const CANDLE_OUT = "/candle-out.webp";

// real candle: you light it at night (dark mode) and blow it out for the day (light mode)
export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  // false on the server and during hydration, next-themes only knows the theme after that
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const still = useReducedMotion();
  const [anim, setAnim] = useState<Anim>(null);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);
  const latest = useRef<ViewTransition>(null);

  if (!mounted) return <span aria-hidden className={cn(box, "bg-muted/60", className)} />;

  const on = resolvedTheme === "dark";
  const lit = anim === "blow" ? false : anim === "light" ? true : on;

  function swap(next: "light" | "dark") {
    const root = document.documentElement;
    if (!still && document.startViewTransition) {
      root.dataset.sky = next === "dark" ? "night" : "day";
      const sky = document.startViewTransition(() => {
        flushSync(() => setTheme(next));
        // next-themes sets the class in an effect, the new picture must not be taken before that
        root.classList.remove("light", "dark");
        root.classList.add(next);
        root.style.colorScheme = next;
      });
      latest.current = sky;
      sky.ready.catch(() => {});
      sky.finished.finally(() => latest.current === sky && delete root.dataset.sky);
      return;
    }
    // soft colour fade only while switching
    root.classList.add("theme-fade");
    setTheme(next);
    window.setTimeout(() => root.classList.remove("theme-fade"), 450);
  }

  function click() {
    if (anim) return;
    const next = on ? "light" : "dark";
    if (still) return swap(next);
    timers.current.forEach(clearTimeout);
    setAnim(on ? "blow" : "light");
    setRun((r) => r + 1);
    // theme flips right when the flame goes out or catches
    timers.current = [
      window.setTimeout(() => swap(next), on ? 450 : 380),
      window.setTimeout(() => setAnim(null), 800),
    ];
  }

  return (
    <motion.button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? "Switch to light mode" : "Switch to dark mode"}
      title={on ? "Blow out the candle" : "Light the candle"}
      className={cn(
        box,
        "candle",
        lit ? "bg-black" : "bg-[#f3ead9]",
        "transition-colors duration-300 outline-none ring-1 ring-black/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      initial={false}
      animate={{
        boxShadow: lit
          ? still
            ? GLOW[0]
            : GLOW
          : "0 0 0px 0px #F9731600, 0 1px 3px 0px #0000004d",
      }}
      transition={lit ? { delay: anim ? 0.3 : 0, duration: 1.8, repeat: still ? 0 : Infinity, ease: "easeInOut" } : { duration: 0.35 }}
    >
      {/* real candle photo, cropped so the flame sits just above centre */}
      <motion.img
        src={CANDLE}
        alt=""
        draggable={false}
        className="pointer-events-none absolute max-w-none select-none"
        style={{ width: "160%", left: "-5%", top: "-11%" }}
        initial={false}
        animate={{
          opacity: lit ? 1 : 0,
          filter: lit && !still ? ["brightness(1)", "brightness(1.18)", "brightness(0.94)", "brightness(1.1)", "brightness(1)"] : "brightness(1)",
        }}
        transition={{
          opacity: { delay: anim === "light" ? 0.3 : 0, duration: 0.3 },
          filter: lit ? { delay: anim ? 0.3 : 0, duration: 1.8, repeat: still ? 0 : Infinity, ease: "easeInOut" } : { duration: 0.2 },
        }}
      />

      {/* daytime: the same candle, not burning, with a thread of smoke */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: lit ? 0 : 1 }}
        transition={{ delay: anim === "light" ? 0.3 : 0, duration: 0.3 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={CANDLE_OUT} alt="" draggable={false} className="absolute inset-0 size-full max-w-none select-none" />
        <svg viewBox="0 0 40 40" className="absolute inset-0 size-full">
          <motion.path
            key={run}
            d="M21.6 17 C18.8 14 24.4 12 21.6 9 C20 7.1 22.2 5.6 21.6 3.8"
            fill="none"
            stroke="#8A7B6C"
            strokeWidth="1"
            style={{ filter: "blur(0.4px)" }}
            strokeLinecap="round"
            initial={anim === "blow" ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: anim === "blow" ? [0, 0.9, 0.55] : 0.55 }}
            transition={{ duration: 0.75, delay: anim === "blow" ? 0.25 : 0, ease: "easeOut" }}
          />
        </svg>
      </motion.span>

      <svg viewBox="0 0 40 40" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
        {anim === "blow" && (
          <g key={`blow-${run}`}>
            {/* breath sweeping in from the left */}
            {[10, 14, 18].map((y, i) => (
              <motion.path
                key={y}
                d={`M-2 ${y} q5 -3 10 0 t8 0`}
                fill="none"
                stroke="#7C93A6"
                strokeOpacity="0.85"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0, x: -4 }}
                animate={{ pathLength: [0, 1, 1], opacity: [0, 1, 0], x: [-4, 3, 8] }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
              />
            ))}
          </g>
        )}

        {anim === "light" && (
          <g key={`light-${run}`}>
            {/* sparks off the match right at the wick */}
            {[
              [-6, -5],
              [5, -7],
              [7, 1],
              [-5, 3],
              [0, -9],
              [3, 5],
            ].map(([dx, dy], i) => (
              <motion.circle
                key={i}
                cx="20"
                cy="17"
                r="0.9"
                fill="#FDE68A"
                initial={{ opacity: 0, x: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], x: dx, y: dy }}
                transition={{ duration: 0.35, delay: 0.12 + i * 0.03, ease: "easeOut" }}
              />
            ))}
            <motion.circle
              cx="20"
              cy="17"
              r="5"
              fill="#FDBA4D"
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.2, 1.3, 1.6] }}
              transition={{ duration: 0.4, delay: 0.15 }}
            />
          </g>
        )}
      </svg>
    </motion.button>
  );
}
