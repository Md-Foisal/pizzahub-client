import { cn } from "@/lib/utils";

// the sticker a Premium shop gets for its window, the only Premium sign on the site
export default function PremiumMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-block -rotate-2 rounded-[3px] bg-[#B52D17] p-[2px] shadow-[0_1px_2px_rgb(0_0_0/0.25)]", className)}>
      <span className="block rounded-[2px] border border-[#F7EEDC]/60 px-1.5 py-[3px] font-heading text-[11px] leading-none font-bold tracking-wide text-[#FFF8E9]">
        Premium
      </span>
    </span>
  );
}
