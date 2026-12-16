import { cn } from "@/lib/utils";

// ink colours, the word itself always says the status.
// the second one is for dark mode, paper slips stay light so they skip it
const styles: Record<string, [string, string]> = {
  pending: ["text-amber-800", "dark:text-amber-300"],
  approved: ["text-green-800", "dark:text-green-300"],
  accepted: ["text-green-800", "dark:text-green-300"],
  paid: ["text-green-800", "dark:text-green-300"],
  rejected: ["text-red-800", "dark:text-red-300"],
  failed: ["text-red-800", "dark:text-red-300"],
  cancelled: ["text-zinc-700", "dark:text-zinc-300"],
  inactive: ["text-zinc-700", "dark:text-zinc-300"],
  expired: ["text-zinc-700", "dark:text-zinc-300"],
  blocked: ["text-red-800", "dark:text-red-300"],
  active: ["text-green-800", "dark:text-green-300"],
};

export default function StatusBadge({ status, onPaper }: { status: string; onPaper?: boolean }) {
  const [ink, night] = styles[status] || ["text-stone-700", "dark:text-stone-300"];
  return (
    <span
      className={cn(
        "inline-block -rotate-2 rounded-[4px] border-[1.5px] border-current px-1.5 py-[3px] font-heading text-[11px] leading-none font-bold tracking-wide uppercase",
        // dashed while nobody has decided yet
        status === "pending" && "border-dashed",
        ink,
        !onPaper && night,
      )}
    >
      {status}
    </span>
  );
}
