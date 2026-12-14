import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  text,
  center,
  className,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(center && "mx-auto text-center", className)}>
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
      <h2 className="section-title mt-2">{title}</h2>
      {text && <p className={cn("section-sub", center && "mx-auto")}>{text}</p>}
    </div>
  );
}
