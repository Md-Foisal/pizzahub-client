import { cn } from "@/lib/utils";

const wheel = (cx: number, spinning?: boolean, wheelClass?: string) => (
  <g>
    <circle cx={cx} cy="65" r="11.5" fill="#26201D" />
    <g className={cn("origin-center [transform-box:fill-box]", spinning && "animate-spin [animation-duration:0.45s] motion-reduce:animate-none", wheelClass)}>
      <circle cx={cx} cy="65" r="7" fill="#E9DCC3" />
      <path d={`M${cx - 7} 65h14M${cx} 58v14`} stroke="#8B7A63" strokeWidth="1.6" />
      <circle cx={cx} cy="65" r="2.2" fill="#8B7A63" />
    </g>
  </g>
);

// the delivery scooter, drawn facing right. rides in the order scene and on the order timeline
export default function Scooter({ className, spinning, withBox, wheelClass }: { className?: string; spinning?: boolean; withBox?: boolean; wheelClass?: string }) {
  return (
    <svg viewBox="0 0 120 78" className={cn("overflow-visible", className)} aria-hidden>
      {withBox && (
        <g>
          <rect x="1" y="17" width="35" height="6" rx="1" fill="#D9B27C" />
          <rect x="1" y="23" width="35" height="6" rx="1" fill="#C99C62" />
          <path d="M1 23h35" stroke="#A67B45" strokeWidth="0.8" />
          <rect x="14" y="17" width="9" height="12" fill="#C8371F" />
        </g>
      )}
      {/* rack */}
      <path d="M0 31h38M8 31l8 9M32 31v6" stroke="#8B7A63" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {wheel(27, spinning, wheelClass)}
      {wheel(97, spinning, wheelClass)}
      {/* fork and front mudguard */}
      <path d="M87 20l10 45" stroke="#B9AE9C" strokeWidth="4" strokeLinecap="round" />
      <path d="M83 62c1-11 9-15 17-13 6 1.5 10 6 11 12-9-5-19-5-28 1z" fill="#C8371F" />
      {/* body, floor and leg shield in one piece */}
      <path d="M8 63c-3-17 7-27 23-27h27c4 0 5 3 6 7l2 8c.6 2 2 3 4 3h6c2 0 3-1 3.5-3l5-30c.5-3 6-3.5 6.5 0 .8 10 0 21-3 31-1.5 6-4 9-9 9.5H45C43 49 13 47 8 63z" fill="#C8371F" />
      <path d="M14 48c4-7 11-9 20-9h22" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M84 27l-3.5 22" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M46 61h34" stroke="#F7EEDC" strokeWidth="2.2" strokeLinecap="round" />
      {/* seat */}
      <path d="M38 35c0-5 3-7 8-7h11c5 0 7 3 7 7z" fill="#3B2A22" />
      {/* handlebar, mirror and headlight */}
      <path d="M88 20l-8-7" stroke="#26201D" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M86 17l2-10" stroke="#B9AE9C" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="88" cy="6" rx="3.6" ry="3" fill="#B9AE9C" />
      <path d="M85 14h7c4 0 6 3 6 6s-2 6-6 6h-5z" fill="#C8371F" />
      <ellipse cx="97" cy="20" rx="2.4" ry="4.6" fill="#FFE3A0" />
    </svg>
  );
}
