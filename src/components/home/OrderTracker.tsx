"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import DeliveryRider from "./DeliveryRider";

// little floating "your order is coming" card next to the pizza.
// the trip itself is css (.trip-* in globals.css), so rider, bar and label stay in step
export default function OrderTracker({ className }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={cn("w-[200px] rounded-2xl border bg-card p-3 text-[12px] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)] sm:w-[230px] sm:px-3.5 sm:text-[13px]", className)}
      animate={still ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="mb-1 flex justify-between gap-2 font-semibold">
        <span>Order #PH-142</span>
        {/* all four sit on the same spot, the trip decides which one shows */}
        <span className="grid text-right text-emerald-700 *:[grid-area:1/1] dark:text-emerald-400">
          {["Placed", "Accepted", "On the way", "At your door"].map((s, i) => (
            <span key={s} className="trip-label" data-stop={i}>{s}</span>
          ))}
        </span>
      </div>
      <div className="-mx-3 overflow-hidden px-3 sm:-mx-3.5 sm:px-3.5">
        <div className="trip-rider mr-[62px]">
          <DeliveryRider className="w-[62px]" />
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <i className="trip-fill block h-full rounded-full bg-[linear-gradient(90deg,var(--primary),#F59E0B)]" />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
        <span>Placed</span>
        <span>Accepted</span>
        <span>At your door</span>
      </div>
    </motion.div>
  );
}
