"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ChefHat, House, Store } from "lucide-react";
import Scooter from "@/components/shared/Scooter";
import { cn } from "@/lib/utils";

const STOPS = [
  { label: "Placed", Icon: Store },
  { label: "Kitchen", Icon: ChefHat },
  { label: "Your door", Icon: House },
];
const RIDE = { duration: 1.8, delay: 0.35, ease: [0.45, 0, 0.2, 1] } as const;

// the order as a short ride: the scooter comes from the stop before and parks where the order is now.
// decoration only, the list below it says the same in words
export default function DeliveryRoad({ stage, stopped }: { stage: 0 | 1 | 2; stopped: boolean }) {
  const still = useReducedMotion();
  const [riding, setRiding] = useState(true);
  const moving = riding && !still && !stopped;

  useEffect(() => {
    const t = setTimeout(() => setRiding(false), (RIDE.delay + RIDE.duration) * 1000);
    return () => clearTimeout(t);
  }, []);

  // the wrapper is exactly as wide as the ride, so 50% is one stop
  const ride = (n: number) => `translateX(${n * 50}%)`;

  return (
    <div aria-hidden className="relative mb-6 overflow-hidden rounded-xl bg-muted/60 px-3 pb-3 pt-4">
      <div className="relative mr-[68px]">
        <motion.div
          initial={still || stopped ? false : { transform: ride(stage - 1) }}
          animate={{ transform: ride(stage) }}
          transition={RIDE}
        >
          <Scooter withBox={!stopped} spinning={moving} className={cn("relative z-10 w-[68px]", stopped && "opacity-50 grayscale")} />
        </motion.div>
      </div>

      <div className="relative -mt-0.5 h-1 overflow-hidden rounded-full bg-border">
        {!stopped && (
          <>
            <div className="absolute inset-y-0 left-0 w-[34px] bg-primary" />
            <motion.div
              className="absolute inset-x-[34px] inset-y-0 bg-primary"
              initial={still ? false : { transform: `translateX(${Math.max(stage - 1, 0) * 50 - 100}%)` }}
              animate={{ transform: `translateX(${stage * 50 - 100}%)` }}
              transition={RIDE}
            />
          </>
        )}
      </div>

      <div className="mt-2 flex justify-between">
        {STOPS.map(({ label, Icon }, i) => (
          <div
            key={label}
            className={cn(
              "flex w-[68px] flex-col items-center gap-0.5 text-center text-xs text-muted-foreground",
              !stopped && i <= stage && "font-semibold text-foreground",
            )}
          >
            <Icon className={cn("size-4", !stopped && i <= stage && "text-primary")} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
