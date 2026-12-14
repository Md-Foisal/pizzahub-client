import type { LucideIcon } from "lucide-react";
import { Pizza } from "lucide-react";

export default function EmptyState({
  title,
  text,
  icon: Icon = Pizza,
  children,
}: {
  title: string;
  text?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center">
      <div className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
        <Icon className="size-7" />
      </div>
      <h3 className="mt-4 font-heading text-xl font-semibold">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
