import { Star } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";

const face = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=100&q=70`;

const reviews = [
  {
    name: "Nora James",
    role: "Regular customer, Brooklyn",
    photo: face("1494790108377-be9c29b29330"),
    text: "Ordered on tuesday for friday's game night. The shop accepted in about 20 minutes and the pizza came right on time, still hot.",
  },
  {
    name: "Alex Hart",
    role: "Regular customer, Midtown",
    photo: face("1507003211169-0a1dd7228f2d"),
    text: "Love that I can filter by area. Found a tiny place two blocks away that makes the best margherita I've had in years.",
  },
  {
    name: "Sofia Romano",
    role: "Shop owner, Soho",
    photo: face("1438761681033-6461ffad8d80"),
    text: "PizzaHub got us our first online customers. Listing took ten minutes and the dashboard is simple enough for my staff too.",
  },
];

export default function Testimonials() {
  return (
    <section className="container-x py-16 md:py-20">
      <SectionHeading center eyebrow="Reviews" title="People keep coming back" text="A few words from customers and shop owners." />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {reviews.map((r, i) => (
          <Reveal key={r.name} delay={i * 0.08} className="h-full">
            <figure className="flex h-full flex-col rounded-3xl border bg-card p-7">
              <div className="flex gap-0.5 text-amber-400" role="img" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, s) => <Star key={s} className="size-4 fill-current" />)}
              </div>
              <blockquote className="mt-4 flex-1 leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar className="size-10">
                  <AvatarImage src={r.photo} alt={r.name} />
                  <AvatarFallback className="bg-secondary text-secondary-foreground">{initials(r.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-muted-foreground">{r.role}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
