"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// little floating "your order is coming" card next to the pizza
export default function OrderTracker({ className }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={cn("w-[200px] rounded-2xl border bg-card p-3 text-[12px] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)] sm:w-[230px] sm:px-3.5 sm:text-[13px]", className)}
      animate={still ? undefined : { y: [0, -8, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="mb-2.5 flex justify-between gap-2 font-semibold">
        <span>Order #PH-142</span>
        <span className="text-emerald-700 dark:text-emerald-400">On the way</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.i
          className="block h-full rounded-full bg-[linear-gradient(90deg,var(--primary),#F59E0B)]"
          // slides instead of growing, so the browser doesn't redo the layout on every frame
          initial={{ x: "-34%" }}
          animate={still ? undefined : { x: ["-66%", "-8%"] }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
        <span>Placed</span>
        <span>Accepted</span>
        <span>At your door</span>
      </div>
    </motion.div>
  );
}
