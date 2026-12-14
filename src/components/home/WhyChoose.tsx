import { CalendarCheck, ChefHat, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { kitchenImage } from "./images";

const perks = [
  { icon: ChefHat, title: "Real local kitchens", text: "Every shop is checked by our team and every menu item is reviewed before it goes live." },
  { icon: CalendarCheck, title: "Order for any day", text: "Birthday on friday? Pick the delivery date now and forget about it." },
  { icon: Truck, title: "Track every order", text: "See when the shop accepts it, right from your dashboard. No guessing." },
  { icon: ShieldCheck, title: "Safe and simple", text: "Your account and orders stay private. Only you and the shop can see them." },
];

export default function WhyChoose() {
  return (
    <section className="container-x grid items-center gap-12 py-16 md:py-20 lg:grid-cols-2">
      <Reveal className="relative order-last lg:order-first">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image src={kitchenImage} alt="Pizza chef at a wood fired oven" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="absolute -right-3 -top-5 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-lg">
          <p className="font-heading text-3xl font-semibold">98%</p>
          <p className="text-xs">orders accepted same day</p>
        </div>
      </Reveal>
      <div>
        <SectionHeading eyebrow="Why PizzaHub" title="Why Choose PizzaHub?" text="We built it for people who just want good pizza without the hassle, and for small shops who want more customers." />
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {perks.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border bg-card p-5">
                <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
