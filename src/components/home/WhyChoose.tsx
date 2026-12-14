import { CalendarCheck, ChefHat, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { heroImage } from "./images";

// order states a customer can see on the dashboard
const statuses = [
  { label: "Pending", className: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" },
  { label: "Accepted", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300" },
  { label: "Rejected", className: "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300" },
];

export default function WhyChoose() {
  return (
    <section className="container-x py-16 md:py-20">
      <SectionHeading eyebrow="Why PizzaHub" title="Why Choose PizzaHub?" text="Built for people who just want good pizza without the hassle, and for small shops who want more customers." />

      {/* bento: tall red tile on the left, three smaller tiles around it */}
      <div className="mt-10 grid auto-rows-[minmax(180px,auto)] gap-5 md:grid-cols-3">
        <Reveal className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground md:row-span-2">
          <div className="relative z-10 max-w-[16rem]">
            <ChefHat className="size-7" />
            <h3 className="mt-4 font-heading text-2xl font-semibold">Real local kitchens</h3>
            <p className="mt-2 text-sm leading-relaxed opacity-85">Every pizza comes from a neighbourhood shop, and every menu item is checked before it goes live.</p>
          </div>
          <p className="relative z-10 font-heading text-6xl font-bold tracking-tight">100%</p>
          {/* pizza peeking out of the corner */}
          <div className="pointer-events-none absolute -bottom-16 -right-16 size-64 overflow-hidden rounded-full border-8 border-white/20 shadow-2xl sm:size-72">
            <Image src={heroImage} alt="" fill sizes="300px" className="object-cover" />
          </div>
        </Reveal>

        <Reveal delay={0.06} className="flex flex-col justify-between rounded-3xl bg-emerald-50 p-7 dark:bg-emerald-400/10">
          <CalendarCheck className="size-6 text-emerald-700 dark:text-emerald-300" />
          <div className="mt-6">
            <h3 className="font-heading text-xl font-semibold">Your day, your time</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Birthday on friday? Pick the delivery date now and forget about it.</p>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="flex flex-col justify-between rounded-3xl bg-amber-50 p-7 dark:bg-amber-400/10">
          <ShieldCheck className="size-6 text-amber-700 dark:text-amber-300" />
          <div className="mt-6">
            <h3 className="font-heading text-xl font-semibold">Safe and simple</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Your account and orders stay private. Only you and the shop can see them.</p>
          </div>
        </Reveal>

        <Reveal delay={0.18} className="flex flex-col justify-between gap-6 rounded-3xl border bg-card p-7 md:col-span-2">
          <div>
            <h3 className="font-heading text-xl font-semibold">Clear status, always</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">Pending, accepted or rejected, you see it on your dashboard the moment the shop decides.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {statuses.map((s) => (
              <span key={s.label} className={`rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
