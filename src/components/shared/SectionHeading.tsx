import { cn } from "@/lib/utils";

export default function SectionHeading({
  title,
  text,
  center,
  className,
}: {
  title: string;
  text?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(center && "mx-auto text-center", className)}>
      <h2 className="section-title">{title}</h2>
      {text && <p className={cn("section-sub", center && "mx-auto")}>{text}</p>}
    </div>
  );
}
