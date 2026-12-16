import { cn } from "@/lib/utils";

// our own small icons for the main links and the main button. two colours like a printed menu:
// the line takes the text colour, one spot is tomato (set --spot to change it)
type Props = { className?: string };

const SPOT = "var(--spot, var(--primary))";

function Print({ className, children }: Props & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden className={cn("size-[18px] shrink-0", className)}>
      {children}
    </svg>
  );
}

export function HomeIcon(p: Props) {
  return (
    <Print {...p}>
      <path d="M9 21v-4.5a3 3 0 0 1 6 0V21z" fill={SPOT} stroke="none" />
      <path d="M2 11.5 12 3l10 8.5M5 9.5V21h14V9.5M17 7V3.5" />
    </Print>
  );
}

export function SliceIcon(p: Props) {
  return (
    <Print {...p}>
      <g fill={SPOT} stroke="none">
        <circle cx="11.8" cy="9.5" r="1.9" />
        <circle cx="9" cy="14.3" r="1.9" />
        <circle cx="14.8" cy="13.8" r="1.8" />
      </g>
      <path d="M12 2.5 21.5 20q-9.5 3-19 0zM4 17.3q8 2.3 16 0" />
    </Print>
  );
}

// shop front with an awning
export function ShopIcon(p: Props) {
  return (
    <Print {...p}>
      <path d="M4.5 3h15L22 10H2z" fill={SPOT} stroke="none" />
      <path d="M4.5 3h15L22 10H2zM4 10v11h16V10M9.5 3 8 10M14.5 3l1.5 7M13.5 21v-6.5H17V21" />
    </Print>
  );
}

// pizza box with the lid up
export function BoxIcon(p: Props) {
  return (
    <Print {...p}>
      <path d="M9 13h6v8H9z" fill={SPOT} stroke="none" />
      <path d="M2.5 13h19v8h-19zM2.5 13l2-10h15l2 10" />
    </Print>
  );
}

// the menu card on the table
export function CardIcon(p: Props) {
  return (
    <Print {...p}>
      <path d="M8 6h8v4H8z" fill={SPOT} stroke="none" />
      <path d="M4.5 2.5h15v19h-15zM8 13.5h8M8 17.5h5" />
    </Print>
  );
}

export function PeopleIcon(p: Props) {
  return (
    <Print {...p}>
      <path d="M2 21c0-5 3-8 7-8s7 3 7 8z" fill={SPOT} stroke="none" />
      <circle cx="9" cy="7" r="3.7" />
      <path d="M2 21c0-5 3-8 7-8s7 3 7 8zM15.5 3.5a3.7 3.7 0 0 1 0 7M18 13.5c2.5 1 4 3.5 4 7.5" />
    </Print>
  );
}
