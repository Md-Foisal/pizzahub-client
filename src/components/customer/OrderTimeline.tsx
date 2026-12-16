import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";
import { dateTime } from "@/lib/format";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";
import DeliveryRoad from "./DeliveryRoad";

// shows how an order moved from placed -> shop decision -> delivery day
export default function OrderTimeline({ order }: { order: Order }) {
  const history = order.statusHistory?.length ? order.statusHistory : [{ status: "pending" as const, at: order.createdAt }];
  const final = history.find((h) => h.status !== "pending");

  const arrived = final?.status === "accepted" && new Date(order.deliveryDate) <= new Date();

  const steps = [
    { key: "placed", title: "Order placed", text: "Waiting for the shop to look at it", at: history[0]?.at, done: true, bad: false },
    {
      key: "decision",
      title: final ? (final.status === "accepted" ? "Accepted by the shop" : final.status === "rejected" ? "Rejected by the shop" : "Cancelled by you") : "Shop decision",
      text: final ? (final.status === "accepted" ? "The kitchen has it on the list" : "This order won't be made") : "Usually within a few hours",
      at: final?.at,
      done: !!final,
      bad: final?.status === "rejected" || final?.status === "cancelled",
    },
    {
      key: "delivery",
      title: "Delivery day",
      text: `Planned for ${new Date(order.deliveryDate).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`,
      at: undefined,
      done: arrived,
      bad: false,
      skip: final && final.status !== "accepted",
    },
  ].filter((s) => !("skip" in s && s.skip));

  const stage = arrived ? 2 : final?.status === "accepted" ? 1 : 0;

  return (
    <>
      <DeliveryRoad stage={stage} stopped={!!final && final.status !== "accepted"} />
      <ol className="relative space-y-6">
        {steps.map((s, i) => {
          const Icon = s.bad ? XCircle : s.done ? CheckCircle2 : i === steps.findIndex((x) => !x.done) ? Clock : Circle;
          return (
            <li key={s.key} className="relative flex gap-4">
              {i < steps.length - 1 && <span className={cn("absolute left-[11px] top-7 h-[calc(100%-4px)] w-0.5", s.done ? "bg-primary" : "bg-border")} />}
              <Icon className={cn("relative size-6 shrink-0", s.bad ? "text-destructive" : s.done ? "text-primary" : "text-muted-foreground")} />
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-muted-foreground">{s.text}</p>
                {s.at && <p className="mt-0.5 text-xs text-muted-foreground">{dateTime(s.at)}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
