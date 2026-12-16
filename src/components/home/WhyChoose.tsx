import Image from "next/image";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { heroImage } from "./images";

const reasons = [
  { title: "Real local kitchens", text: "Every pizza comes from a neighbourhood shop, and every menu item is checked before it goes live." },
  { title: "Your day, your time", text: "Birthday on friday? Pick the delivery date now and forget about it." },
  { title: "Safe and simple", text: "Your account and orders stay private. Only you and the shop can see them." },
  { title: "Clear status, always", text: "You see it on your dashboard the moment the shop decides.", stamps: ["pending", "accepted", "rejected"] },
];

// reads like the board next to the counter: one big pizza and a plain list
export default function WhyChoose() {
  return (
    <section className="container-x py-16 md:py-20">
      <div className="grid overflow-hidden rounded-2xl bg-[#B52D17] text-[#FFF8E9] lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal className="relative min-h-56 overflow-hidden lg:min-h-0">
          <div className="absolute left-1/2 top-8 aspect-square w-[115%] -translate-x-1/2 overflow-hidden rounded-full shadow-2xl lg:left-auto lg:right-12 lg:top-1/2 lg:w-[130%] lg:-translate-y-1/2 lg:translate-x-0">
            <Image src={heroImage} alt="" fill sizes="(max-width: 1024px) 115vw, 640px" className="object-cover" />
          </div>
        </Reveal>
        <div className="bg-[#B52D17] p-7 sm:p-10 lg:bg-transparent lg:pl-4">
          <SectionHeading title="Why Choose PizzaHub?" />
          <dl className="mt-6 divide-y divide-[#FFF8E9]/25 border-t border-[#FFF8E9]/25">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.06} className="grid gap-x-6 gap-y-1 py-5 sm:grid-cols-[12rem_1fr]">
                <dt className="font-heading text-lg leading-snug font-semibold">{r.title}</dt>
                <dd className="leading-relaxed text-[#FFF8E9]/90">
                  {r.text}
                  {r.stamps && (
                    <span className="slip mt-4 flex w-fit gap-4 px-4 pt-3 pb-4">
                      {r.stamps.map((s) => <StatusBadge key={s} status={s} onPaper />)}
                    </span>
                  )}
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
