import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// same limits as the vendor subscription page
const plans = [
  { name: "Free", text: "Up to 3 active items", price: "$0", pro: false },
  { name: "Premium", text: "Unlimited items, badge, featured", price: "$19/mo", pro: true },
];

export default function VendorBand() {
  return (
    <section className="container-x py-8 md:py-12">
      <Reveal className="grid items-center gap-8 rounded-[2rem] bg-[oklch(0.22_0.02_40)] p-8 text-white sm:p-10 md:p-12 lg:grid-cols-[1.2fr_0.8fr] dark:border dark:bg-card">
        <div>
          <h2 className="font-heading text-3xl font-semibold leading-tight md:text-4xl lg:text-[2.75rem]">
            Own a pizza shop?
            <br />
            Bring it online in minutes.
          </h2>
          <p className="mt-3 max-w-md text-white/65">
            List your menu for free. Go Premium to get a badge, unlimited items and a spot in the featured section.
          </p>
          <Button asChild className="mt-6 h-11 rounded-full px-6">
            <Link href="/signup">
              List your restaurant <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={cn(
                "flex items-center justify-between gap-4 rounded-2xl border px-5 py-4",
                p.pro ? "border-primary bg-white/10" : "border-white/15",
              )}
            >
              <div>
                <p className="flex items-center gap-1.5 text-lg font-semibold">
                  {p.name}
                  {p.pro && <Star className="size-4 fill-amber-400 text-amber-400" />}
                </p>
                <p className="text-sm text-white/60">{p.text}</p>
              </div>
              <p className="shrink-0 text-lg font-semibold">{p.price}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
