import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const steps = [
  { title: "Find your pizza", text: "Search by name, filter by category or area and sort by price." },
  { title: "Pick a day", text: "Choose a delivery date, add your address and any special note for the kitchen." },
  { title: "Track it", text: "The shop accepts your order and you see the status change on your dashboard." },
];

// one strip cut in three along the dashed lines, like a raffle ticket
export default function HowItWorks() {
  return (
    <section className="container-x py-16 md:py-20">
      <SectionHeading title="How PizzaHub Works" />
      <ol className="mt-8 divide-y-2 divide-dashed divide-foreground/20 border-y-2 border-foreground/80 md:grid md:grid-cols-3 md:divide-x-2 md:divide-y-0">
        {steps.map(({ title, text }, i) => (
          <Reveal key={title} as="li" delay={i * 0.08} className="list-none">
            <div className="flex gap-5 py-7 transition-transform duration-300 hover:-translate-y-1 md:px-7">
              <span className="font-heading text-6xl leading-[0.8] font-bold text-primary">{i + 1}</span>
              <div>
                <h3 className="font-heading text-xl font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
