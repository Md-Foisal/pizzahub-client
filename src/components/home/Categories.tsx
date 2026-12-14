import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { CATEGORIES } from "@/lib/types";
import { categoryImages } from "./images";

const blurbs: Record<string, string> = {
  "Classic Pizzas": "Margherita, pepperoni and the old favourites",
  "Vegetarian Pizzas": "Garden veg, paneer and cheesy greens",
  "Meat Lovers": "Loaded with beef, chicken and sausage",
  "Specialty / Gourmet Pizzas": "Truffle, burrata and chef specials",
  "Sides & Appetizers": "Garlic bread, wings and dips",
  "Beverages & Desserts": "Shakes, sodas and lava cake",
};

export default function Categories() {
  return (
    <section className="bg-secondary/40 py-16 md:py-20">
      <div className="container-x">
        <SectionHeading center eyebrow="Categories" title="What are you craving?" text="Jump straight into a category and see everything nearby." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c} delay={(i % 3) * 0.07} className="h-full">
              <Link
                href={`/menu?category=${encodeURIComponent(c)}`}
                className="group relative flex h-52 items-end overflow-hidden rounded-3xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Image src={categoryImages[c]} alt={c} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="relative p-5 text-white">
                  <h3 className="font-heading text-xl font-semibold">{c}</h3>
                  {/* blurb kept to one line so every card stays the same height */}
                  <p className="mt-1 line-clamp-1 text-sm text-white/80">{blurbs[c]}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
