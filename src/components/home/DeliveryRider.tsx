import Scooter from "@/components/shared/Scooter";

const BOXES = [0, 1, 2, 3, 4, 5];

// the scooter from the order page with someone on it and a full evening of pizzas on the rack
export default function DeliveryRider({ className }: { className?: string }) {
  return (
    <svg viewBox="-2 -26 122 104" className={className} aria-hidden>
      {BOXES.map((n) => (
        // not stacked perfectly, nobody has time for that on a friday
        <g key={n} transform={`translate(${[0, 1.2, -0.6, 0.8, -1, 0.5][n]} ${24 - n * 6.6})`}>
          <rect width="36" height="6.2" rx="1" fill={n % 2 ? "#D9B27C" : "#C99C62"} />
          <path d="M0 2.2h36" stroke="#A67B45" strokeWidth="0.8" />
          <rect x="13" width="10" height="6.2" fill="#C8371F" />
        </g>
      ))}
      {/* strap around the stack */}
      <path d="M6 31V-9h24v40" stroke="#3B2A22" strokeWidth="1.5" fill="none" />
      <svg x="0" y="0" width="120" height="78" viewBox="0 0 120 78" overflow="visible">
        <Scooter wheelClass="trip-wheel" />
      </svg>
      {/* leg and shoe */}
      <path d="M50 29l19 3 1 24" stroke="#34435A" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M66 55h8c4 0 6 2 6 5H66z" fill="#26201D" />
      {/* jacket */}
      <path d="M42 31c-1-11 1-22 6-28 3-3 10-3 12 1 2 8 0 18-2 27z" fill="#2F6B4A" />
      <path d="M43 25h16" stroke="#F7EEDC" strokeWidth="2" />
      <path d="M55 7l11 11 14-4" stroke="#25573C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="81" cy="13.5" r="3" fill="#B97A50" />
      {/* face, then the helmet over it */}
      <path d="M53-2h7v6h-7z" fill="#A96C45" />
      <circle cx="59" cy="-8" r="7.5" fill="#B97A50" />
      <path d="M49-6c-2-11 4-17 11-17 6 0 10 4 10 10l-12 1-1 8c-3 1-7 1-8-2z" fill="#F7EEDC" />
      <path d="M51-15c4-4 12-5 18-2" stroke="#C8371F" strokeWidth="2.6" fill="none" />
      <path d="M57-5l3 6" stroke="#3B2A22" strokeWidth="1.2" />
    </svg>
  );
}
