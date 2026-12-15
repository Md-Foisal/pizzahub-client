"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

const KEY = "ph-door-seen";
const RED = "#C8371F";
const CREAM = "#F7EEDC";
const JAMB = "#2A0D07";
const EASE = [0.7, 0, 0.25, 1] as const;

// unsplash photos, saved small in /public. the originals were 600kb together and slowed down the first load
const WOOD = "/door-wood.avif";
// blurred behind the glass anyway, so this one can be tiny
const ROOM = "/door-room.avif";

// brushed brass, reused for handles, plates and the kick plate
const BRASS_NAIL = "radial-gradient(circle at 35% 30%,#FFF1BF,#C9A24B 45%,#5E4318)";
const BRASS = "linear-gradient(90deg,#7A5A22,#C9A24B 22%,#F6E3A1 45%,#C9A24B 62%,#8C6A2A 85%,#5E4318)";

// raised moulding look: light catches top-left, shadow sits bottom-right
const RAISED = "inset 3px 3px 2px #ffffff22, inset -3px -3px 4px #00000080, 0 0 0 3px #0000002e, 2px 3px 6px #00000066";
const RECESSED = "inset 4px 4px 8px #000000aa, inset -2px -2px 2px #ffffff1c";

type Phase = "closed" | "open";

// one door leaf: photo wood, arched glass onto the dining room, a raised panel and brass fittings
function Leaf({ side, open }: { side: "l" | "r"; open: boolean }) {
  const left = side === "l";
  return (
    <motion.div
      className="relative flex-1 overflow-hidden"
      style={{
        backgroundColor: "#5A160C",
        transformOrigin: left ? "left center" : "right center",
        boxShadow: left ? "inset -2px 0 0 #00000099" : "inset 2px 0 0 #ffffff14",
      }}
      initial={false}
      animate={{ rotateY: open ? (left ? -105 : 105) : 0 }}
      transition={{ duration: 1.25, ease: EASE }}
    >
      {/* wood grain, the right leaf is mirrored so the grain meets at the seam */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${WOOD})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
          transform: left ? undefined : "scaleX(-1)",
        }}
      />
      {/* soft sheen down the leaf plus a darker edge at the hinge */}
      <div
        className="absolute inset-0"
        style={{
          background: left
            ? "linear-gradient(90deg,#0000008c,transparent 14%,#ffffff12 55%,transparent 72%,#00000040)"
            : "linear-gradient(270deg,#0000008c,transparent 14%,#ffffff12 55%,transparent 72%,#00000040)",
        }}
      />

      {/* arched window: moulding, then glass */}
      <div
        className="absolute"
        style={{ inset: "7% 12% 40%", borderRadius: "50% 50% 4px 4px / 22% 22% 4px 4px", boxShadow: RAISED, padding: "3.5%" }}
      >
        <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: "inherit", boxShadow: RECESSED, background: "#1a0f0a" }}>
          {/* same room photo in both leaves, each shows its own half */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ROOM}
            alt=""
            draggable={false}
            className="absolute top-0 h-full max-w-none object-cover"
            style={{ width: "200%", [left ? "left" : "right"]: 0, filter: "blur(3px) saturate(1.1)", transform: "scale(1.04)" }}
          />
          {/* warm lamp light and a little depth inside */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,#F59E0B33,#7C2D1255)", mixBlendMode: "multiply" }} />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 85%,#FDBA4D40,transparent 65%)" }} />
          {/* glass reflection */}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(125deg,#ffffff38 0%,#ffffff12 28%,transparent 42%,transparent 70%,#ffffff14 82%,transparent 90%)" }}
          />
          {/* muntin bars */}
          <div className="absolute inset-y-0 left-1/2 w-[3%] min-w-1 -translate-x-1/2" style={{ background: "linear-gradient(90deg,#1a0603,#4a170c,#1a0603)", boxShadow: "0 0 4px #000a" }} />
          <div className="absolute inset-x-0 top-[58%] h-[2%] min-h-1" style={{ background: "linear-gradient(180deg,#5a1d10,#1a0603)", boxShadow: "0 2px 4px #000a" }} />
          <div className="absolute inset-0" style={{ borderRadius: "inherit", boxShadow: "inset 0 0 18px #000c" }} />
        </div>
      </div>

      {/* lower raised panel with a recessed field */}
      <div className="absolute" style={{ left: "12%", right: "12%", top: "66%", bottom: "11%", borderRadius: 4, boxShadow: RAISED, padding: "4%" }}>
        <div className="h-full w-full rounded-[3px]" style={{ boxShadow: RECESSED, background: "linear-gradient(160deg,#ffffff0d,transparent 40%,#00000033)" }} />
      </div>

      {/* brass push plate and pull handle near the seam */}
      <div
        className="absolute rounded-[3px]"
        style={{ top: "47%", height: "14%", width: "clamp(18px,4.5%,34px)", [left ? "right" : "left"]: "5%", background: BRASS, boxShadow: "1px 3px 6px #000a, inset 0 1px 0 #fff6" }}
      />
      <div
        className="absolute rounded-full"
        style={{
          top: "49%",
          height: "10%",
          width: "clamp(7px,1.6%,12px)",
          [left ? "right" : "left"]: "calc(5% + clamp(5px,1.4%,11px))",
          background: BRASS,
          boxShadow: "3px 6px 8px #000b, inset 0 1px 1px #fff8",
        }}
      />

      {/* brass kick plate */}
      <div className="absolute inset-x-[4%] bottom-[2%] h-[6%]" style={{ background: "linear-gradient(180deg,#E9D08A,#B08A3E 30%,#7A5A22 80%,#4A3412)", boxShadow: "0 -1px 0 #0006, 0 3px 6px #0008", opacity: 0.9 }} />

      {/* the leaf darkens as it swings away from the light */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-black"
        initial={false}
        animate={{ opacity: open ? 0.7 : 0 }}
        transition={{ duration: 1.25, ease: EASE }}
      />
    </motion.div>
  );
}

export default function DoorIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase | null>(null);
  const pushRef = useRef<HTMLButtonElement>(null);

  // ask for the door photos with the html, so the wood is there when the door shows up
  if (pathname === "/") {
    preload(WOOD, { as: "image", fetchPriority: "high" });
    preload(ROOM, { as: "image", fetchPriority: "high" });
  }

  // decide on mount only, so the server never renders the overlay.
  // sessionStorage so the door shows once per visit (new tab / window), not on every page
  useEffect(() => {
    if (pathname !== "/") return;
    let seen = true;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      // private mode or blocked storage, just skip the intro
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      sessionStorage.setItem(KEY, "1");
      setPhase("closed");
    }, 0);
    return () => clearTimeout(t);
    // only the first page the visitor lands on matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = useCallback(() => setPhase((p) => (p === "closed" ? "open" : p)), []);
  const skip = useCallback(() => setPhase(null), []);

  useEffect(() => {
    if (phase === "closed") {
      pushRef.current?.focus();
      const t = setTimeout(open, 2200);
      return () => clearTimeout(t);
    }
    if (phase === "open") {
      const t = setTimeout(skip, 1700);
      return () => clearTimeout(t);
    }
  }, [phase, open, skip]);

  // leaving the home page mid intro should never leave the door behind
  const visible = phase !== null && pathname === "/";

  // no scrolling behind the door, esc skips it
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [visible, skip]);

  if (!visible) return null;
  const isOpen = phase === "open";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to PizzaHub"
      className="fixed inset-0 z-[300] flex flex-col"
      style={{
        background: isOpen ? "transparent" : "#1C1917",
        transition: "background 0.01s 0.2s",
      }}
    >
      {/* striped canvas awning with soft folds and a scalloped edge */}
      <motion.div
        className="relative z-[3] h-20 flex-none sm:h-24"
        style={{
          background: `linear-gradient(180deg,#ffffff30,transparent 35%,#0000004d),repeating-linear-gradient(90deg,#0000001f 0,transparent 14px,#ffffff14 30px,transparent 46px,#0000001f 60px),repeating-linear-gradient(90deg,${RED} 0 60px,${CREAM} 60px 120px)`,
          boxShadow: "0 14px 24px #0008",
        }}
        initial={false}
        animate={{ y: isOpen ? "-140%" : "0%" }}
        transition={{ duration: 0.9, delay: isOpen ? 0.5 : 0, ease: EASE }}
      >
        <div
          className="absolute inset-x-0 -bottom-[22px] h-[22px]"
          style={{
            background: `radial-gradient(circle at 30px -2px,${RED} 22px,transparent 23px) 0 0/120px 22px,radial-gradient(circle at 90px -2px,${CREAM} 22px,transparent 23px) 0 0/120px 22px`,
            filter: "drop-shadow(0 6px 5px #0009)",
          }}
        />
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl px-[22px] py-1.5 font-heading text-[24px] font-bold tracking-tight sm:text-[30px]"
          style={{ background: "linear-gradient(180deg,#2b2522,#141110)", color: CREAM, boxShadow: "0 4px 10px #0009, inset 0 1px 0 #ffffff1f" }}
        >
          PizzaHub
        </span>
      </motion.div>

      <div className="relative flex flex-1 cursor-pointer" onClick={open} style={{ perspective: 1800 }}>
        {/* warm light from the room spills out through the gap */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 45% 70% at 50% 55%,#FFD48ACC,#F59E0B66 40%,transparent 75%)" }}
          initial={false}
          animate={{ opacity: isOpen ? [0, 1, 0] : 0 }}
          transition={{ duration: 1.6, times: [0, 0.35, 1], ease: "easeOut" }}
        />

        {/* dark wood jamb around the doorway */}
        <div
          className="relative flex flex-1"
          style={{
            border: `clamp(8px,1.6vw,16px) solid ${isOpen ? "transparent" : JAMB}`,
            borderBottom: 0,
            boxShadow: isOpen ? "none" : "inset 0 0 0 2px #000, inset 0 10px 18px #000c",
            transition: "border-color 0.2s, box-shadow 0.2s",
            transformStyle: "preserve-3d",
          }}
        >
          <Leaf side="l" open={isOpen} />
          <Leaf side="r" open={isOpen} />
        </div>

        <div className="pointer-events-none absolute inset-0 z-[4] transition-opacity duration-300" style={{ opacity: isOpen ? 0 : 1 }}>
          {/* enamel sign hanging from a nail on two strings, swings a little */}
          <div className="absolute left-1/2 top-[11%] -translate-x-1/2">
            <div className="absolute -top-[46px] left-1/2 size-2 -translate-x-1/2 rounded-full" style={{ background: BRASS_NAIL, boxShadow: "1px 2px 3px #000a" }} />
            <motion.div style={{ transformOrigin: "50% -42px" }} animate={{ rotate: [-2.5, 2.5, -2.5] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}>
              <svg className="absolute -top-[43px] left-0 h-[46px] w-full overflow-visible" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden>
                <path d="M50 0 L12 46 M50 0 L88 46" stroke="#E8DCC2" strokeWidth="1.4" vectorEffect="non-scaling-stroke" fill="none" />
              </svg>
              <div
                className="relative whitespace-nowrap rounded-md px-5 py-2.5 font-heading text-base font-extrabold sm:text-[21px]"
                style={{
                  background: "linear-gradient(170deg,#FFFBF2,#F1E6CF 60%,#E2D3B4)",
                  color: "#1C1917",
                  border: "3px solid #1C1917",
                  outline: "2px solid #F1E6CF",
                  boxShadow: "0 14px 18px -4px #000a, 0 3px 4px #0007, inset 0 1px 0 #fff",
                }}
              >
                {/* little eyelets where the string goes through */}
                <span className="absolute left-[12%] top-1 size-1.5 rounded-full" style={{ background: BRASS_NAIL }} />
                <span className="absolute right-[12%] top-1 size-1.5 rounded-full" style={{ background: BRASS_NAIL }} />
                We&apos;re <b style={{ color: "#2F7A4B" }}>open</b> · come in
              </div>
            </motion.div>
          </div>

          <button
            ref={pushRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
            className="pointer-events-auto absolute bottom-[12%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-[26px] py-3.5 text-[15px] font-semibold outline-offset-4 focus-visible:outline-2 focus-visible:outline-amber-300"
            style={{ background: CREAM, color: "#1C1917", boxShadow: "0 10px 30px #0008" }}
          >
            Push the door →
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              skip();
            }}
            className="pointer-events-auto absolute bottom-[18px] right-[18px] text-[13px] text-white/70 underline-offset-4 hover:text-white hover:underline"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
