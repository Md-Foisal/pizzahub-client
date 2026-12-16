const Window = ({ x, y, w = 7, h = 8 }: { x: number; y: number; w?: number; h?: number }) => <rect x={x} y={y} width={w} height={h} rx="0.8" fill="var(--pane)" />;

function Tree({ x, s = 1 }: { x: number; s?: number }) {
  return (
    <g transform={`translate(${x} 64) scale(${s})`}>
      <path d="M0 0v-12" stroke="var(--trunk)" strokeWidth="2" />
      <path d="M-8-15c-2-6 2-9 4-9 0-5 7-6 9-1 4 0 5 6 2 9-3 4-12 4-15 1z" fill="var(--leaf)" />
    </g>
  );
}

// the street behind the rider: the pizzeria on the left, the customer's house on the right.
// colours are in .street in globals.css, the windows light up in dark mode
export default function DeliveryStreet() {
  return (
    <div className="street pointer-events-none absolute inset-0">
      {/* houses in between, a bit further away */}
      <svg viewBox="0 0 120 64" className="absolute bottom-0 left-1/2 h-16 w-[120px] -translate-x-1/2 opacity-70">
        <path d="M6 64V34l13-11 13 11v30z" fill="var(--wall-2)" />
        <path d="M3 36l16-14 16 14" stroke="var(--roof-2)" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <Window x={11} y={40} w={6} h={7} />
        <Window x={21} y={40} w={6} h={7} />
        <path d="M44 64V20h26v44z" fill="var(--wall-1)" />
        <path d="M42 18h30v4H42z" fill="var(--roof-2)" />
        <Window x={48} y={27} w={6} h={7} />
        <Window x={60} y={27} w={6} h={7} />
        <Window x={48} y={40} w={6} h={7} />
        <Window x={60} y={40} w={6} h={7} />
        <path d="M84 64V38l12-10 12 10v26z" fill="var(--wall-2)" />
        <path d="M81 40l15-13 15 13" stroke="var(--roof-1)" strokeWidth="3" fill="none" strokeLinejoin="round" />
        <Window x={92} y={42} w={8} h={8} />
        <Tree x={77} s={0.9} />
        <Tree x={115} s={0.75} />
      </svg>

      {/* the pizzeria, chimney on because the oven is */}
      <svg viewBox="0 0 70 64" className="absolute bottom-0 left-0 h-16 w-[70px]">
        <path d="M44 16V4h7v12z" fill="var(--roof-2)" />
        <path d="M0 14h58v50H0z" fill="var(--wall-1)" />
        <path d="M0 12h61v4H0z" fill="var(--roof-1)" />
        <Window x={8} y={20} />
        <Window x={24} y={20} />
        <Window x={40} y={20} />
        <path d="M6 42h26v16H6z" fill="var(--pane)" />
        <path d="M40 42h11v22H40z" fill="var(--roof-2)" />
        <path d="M2 33h54l3 8H0z" fill="#F7EEDC" />
        <path d="M2 33h8l-2 8H0zM18 33h8v8h-9zM34 33h8l1 8h-9zM50 33h6l3 8h-8z" fill="var(--roof-1)" />
      </svg>

      {/* home: lamp over the door, someone is waiting */}
      <svg viewBox="0 0 78 64" className="absolute right-0 bottom-0 h-16 w-[78px]">
        <Tree x={5} />
        <path d="M18 64V28l28-20 28 20v36z" fill="var(--wall-3)" />
        <path d="M12 31l34-24 34 24" stroke="var(--roof-1)" strokeWidth="4.5" fill="none" strokeLinejoin="round" />
        <Window x={41} y={18} w={9} h={9} />
        <Window x={24} y={35} w={12} h={11} />
        <path d="M30 35v11M24 40.5h12M45.5 18v9" stroke="var(--wall-3)" strokeWidth="1" />
        <radialGradient id="porch-light">
          <stop offset="0" stopColor="var(--lamp-glow)" />
          <stop offset="1" stopColor="var(--lamp-glow)" stopOpacity="0" />
        </radialGradient>
        <circle cx="61" cy="37" r="17" fill="url(#porch-light)" />
        <path d="M55 41h13v23H55z" fill="var(--roof-1)" />
        <circle cx="65" cy="53" r="1.1" fill="#F7EEDC" />
        <circle cx="61.5" cy="36.5" r="1.8" fill="var(--pane)" />
      </svg>
    </div>
  );
}
