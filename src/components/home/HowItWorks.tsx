import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const steps = [
  { title: "Find your pizza", text: "Search by name, filter by category or area and sort by price." },
  { title: "Pick a day", text: "Choose a delivery date, add your address and any special note for the kitchen." },
  { title: "Track it", text: "The shop accepts your order and you see the status change on your dashboard." },
];

export default function HowItWorks() {
  return (
    <section className="container-x py-16 md:py-20">
      <SectionHeading center eyebrow="How it works" title="How PizzaHub Works" text="Three steps, that's it." />
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map(({ title, text }, i) => (
          <Reveal key={title} as="li" delay={i * 0.08} className="h-full list-none">
            <div className="h-full rounded-3xl border bg-card p-7 transition-transform duration-300 hover:-translate-y-1">
              {/* dark number square, flips to light in dark mode */}
              <span className="grid size-11 place-items-center rounded-2xl bg-foreground font-heading text-lg font-bold text-background">{i + 1}</span>
              <h3 className="mt-5 font-heading text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
