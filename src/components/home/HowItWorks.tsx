import { ClipboardList, Search, UtensilsCrossed } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const steps = [
  { icon: Search, title: "Find a pie", text: "Search by name, filter by category or area and sort by price." },
  { icon: ClipboardList, title: "Place the order", text: "Pick a delivery date, add your address and any special note for the kitchen." },
  { icon: UtensilsCrossed, title: "Shop confirms it", text: "The restaurant accepts your order and you see the status change live." },
];

export default function HowItWorks() {
  return (
    <section className="bg-[oklch(0.25_0.03_40)] py-16 text-[oklch(0.95_0.015_85)] md:py-20 dark:bg-card">
      <div className="container-x">
        <SectionHeading center eyebrow="How it works" title="How PizzaHub Works" text="Three steps, that's it." className="[&_p.section-sub]:text-white/70" />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.1}>
              <li className="relative h-full rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="absolute right-5 top-4 font-heading text-5xl font-semibold text-white/10">0{i + 1}</span>
                <div className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
