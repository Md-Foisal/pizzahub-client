"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Scooter from "@/components/shared/Scooter";
import { cn } from "@/lib/utils";
import type { Sendoff } from "./SendoffHost";

// box size and wall height in px, the whole scene is scaled for the screen from outside
const S = 200;
const H = 26;
const TOTAL = 3.3;
const at = (...s: number[]) => s.map((x) => x / TOTAL);

const KRAFT = "linear-gradient(150deg,#E3BF8C,#D2A669 55%,#C39455)";
const INSIDE = "linear-gradient(170deg,#F3E2C6,#E2C79F)";
const WALL = "linear-gradient(90deg,#B98A4D,#D0A468 30%,#C89A5C 70%,#B08146)";

// transforms are written as full strings so the browser runs them off the main thread.
// the next page loads underneath at the same time and the scene stays smooth
const tilt = (y: number, rx: number, s: number, x = 0) => `translate3d(${x}px,${y}px,0px) scale(${s}) rotateX(${rx}deg)`;

// where the box ends up: on the rack behind the seat
const RACK = { x: -80, y: 42, s: 0.34 };

export default function OrderSendoff({ image, shop, pizza }: Sendoff) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-background/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: TOTAL, times: at(0, 0.2, 2.95, TOTAL), ease: "linear" }}
    >
      <div className="absolute size-[34rem] rounded-full bg-[radial-gradient(circle,#F59E0B38,transparent_65%)]" />

      <div className="relative h-[300px] w-[300px] max-sm:scale-90">
        {/* scooter and box drive off together */}
        <motion.div
          className="absolute inset-0"
          initial={{ transform: "translateX(0px)" }}
          animate={{ transform: ["translateX(0px)", "translateX(0px)", "translateX(-10px)", "translateX(1300px)"] }}
          transition={{ duration: TOTAL, times: at(0, 2.15, 2.35, TOTAL), ease: ["linear", "easeOut", [0.6, 0, 0.9, 0.6]] }}
        >
          <motion.div
            className="absolute bottom-[34px] left-[35px] w-[230px]"
            initial={{ transform: "translateX(-1000px)" }}
            animate={{ transform: ["translateX(-1000px)", "translateX(-1000px)", "translateX(0px)", "translateX(0px)"] }}
            transition={{ duration: TOTAL, times: at(0, 0.95, 1.7, TOTAL), ease: ["linear", [0.15, 0.7, 0.3, 1], "linear"] }}
          >
            <Scooter spinning className="w-full drop-shadow-[0_10px_8px_rgb(0_0_0/0.25)]" />
          </motion.div>

          {/* the box: seen from above first, then it tips side-on and lands on the rack */}
          <div className="absolute left-[50px] top-[30px] [perspective:900px]" style={{ width: S, height: S }}>
            <motion.div
              className="relative size-full [transform-style:preserve-3d]"
              initial={{ transform: tilt(30, 48, 0.7) }}
              animate={{
                transform: [tilt(30, 48, 0.7), tilt(0, 48, 1), tilt(0, 48, 1), tilt(6, 50, 0.97), tilt(0, 48, 1), tilt(0, 48, 1), tilt(-60, 70, 0.6, -50), tilt(RACK.y, 86, RACK.s, RACK.x), tilt(RACK.y, 86, RACK.s, RACK.x)],
              }}
              transition={{ duration: TOTAL, times: at(0, 0.3, 0.85, 0.95, 1.1, 1.6, 1.85, 2.1, TOTAL), ease: ["backOut", "linear", "easeOut", "easeOut", "linear", "easeOut", "easeIn", "linear"] }}
            >
              <div className="absolute inset-0 rounded-[3px]" style={{ background: INSIDE, boxShadow: "0 0 30px rgb(0 0 0 / 0.3)" }} />
              {/* what they just ordered: pizzas sit round on their crust, sides and drinks in a tray */}
              <div
                className={cn(
                  "absolute shadow-[0_4px_8px_rgb(0_0_0/0.35)]",
                  pizza ? "inset-[9px] rounded-full bg-[radial-gradient(circle,#E8A33D_55%,#C97B2E_72%,#A85F22)] p-[9px]" : "inset-4 rounded-2xl bg-[#F7EEDC] p-1.5",
                )}
              >
                <div className={cn("relative size-full overflow-hidden", pizza ? "rounded-full" : "rounded-xl")}>
                  {image && <Image src={image} alt="" fill loading="eager" sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
                </div>
              </div>
              {/* four walls */}
              <div className="absolute bottom-full left-0 w-full origin-bottom" style={{ height: H, background: INSIDE, transform: "rotateX(-90deg)" }} />
              <div className="absolute left-0 top-0 h-full origin-left" style={{ width: H, background: "#D9BB8D", transform: "rotateY(-90deg)" }} />
              <div className="absolute right-0 top-0 h-full origin-right" style={{ width: H, background: "#D9BB8D", transform: "rotateY(90deg)" }} />
              <div className="absolute left-0 top-full w-full origin-top" style={{ height: H, background: WALL, transform: "rotateX(90deg)" }}>
                <div className="mx-auto h-full w-12 bg-[#C8371F]" />
              </div>
              {/* lid, hinged at the back */}
              <motion.div
                className="absolute inset-0 origin-top [transform-style:preserve-3d]"
                initial={{ transform: `translateZ(${H}px) rotateX(112deg)` }}
                animate={{ transform: [112, 112, 0, 7, 0, 0].map((d) => `translateZ(${H}px) rotateX(${d}deg)`) }}
                transition={{ duration: TOTAL, times: at(0, 0.5, 0.88, 0.98, 1.08, TOTAL), ease: ["linear", "easeIn", "easeOut", "easeIn", "linear"] }}
              >
                <div className="absolute inset-0 rounded-[3px] [backface-visibility:hidden] [transform:rotateX(180deg)]" style={{ background: INSIDE }} />
                <div className="absolute inset-0 flex items-center justify-center rounded-[3px] [backface-visibility:hidden]" style={{ background: KRAFT, boxShadow: "inset 0 0 0 2px #B98A4D66" }}>
                  <div className="absolute inset-y-0 left-1/2 w-12 -translate-x-1/2 bg-[#C8371F]" />
                  {/* the sticker gets slapped on once the lid is down */}
                  <motion.div
                    className="relative flex size-28 items-center justify-center rounded-full border-[3px] border-dashed border-[#C8371F] bg-[#F7EEDC] shadow-md"
                    initial={{ opacity: 0, transform: "scale(1.9) rotate(14deg)" }}
                    animate={{ opacity: [0, 0, 1, 1], transform: ["scale(1.9) rotate(14deg)", "scale(1.9) rotate(14deg)", "scale(1) rotate(-8deg)", "scale(1) rotate(-8deg)"] }}
                    transition={{ duration: TOTAL, times: at(0, 1.1, 1.28, TOTAL), ease: ["linear", "easeIn", "linear"] }}
                  >
                    <span className="font-heading text-lg font-extrabold tracking-tight text-[#C8371F]">PizzaHub</span>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        <p className="absolute inset-x-0 -bottom-6 text-center font-heading text-lg font-semibold">{shop ? `Sent to ${shop}` : "Order sent"}</p>
      </div>
    </motion.div>
  );
}
