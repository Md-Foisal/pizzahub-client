"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cardFor } from "@/lib/takeoff";

const DURATION = 520;

// the big photo frame. coming from a menu card it starts on that card's photo and grows into place
export default function ItemPhoto({ id, children }: { id: string; children?: React.ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [card] = useState(() => cardFor(id));

  useLayoutEffect(() => {
    const el = frame.current;
    const from = cardFor(id);
    if (!el || !from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = performance.now();
    // the click is too long ago to still feel like one move
    if (!from.startedAt && now - from.at > 1200) return;
    from.startedAt ??= now;
    const done = now - from.startedAt;
    if (done >= DURATION) return;

    const to = el.getBoundingClientRect();
    // the page goes back to the top after this, so measure as if it were there already
    const top = to.top + window.scrollY;
    const { rect } = from;
    const ride = el.animate(
      [
        { transformOrigin: "0 0", transform: `translate(${rect.left - to.left}px,${rect.top - top}px) scale(${rect.width / to.width})`, zIndex: 20 },
        { transformOrigin: "0 0", transform: "none", zIndex: 20 },
      ],
      { duration: DURATION, easing: "cubic-bezier(0.3,0.7,0.2,1)" },
    );
    ride.currentTime = done;
    return () => ride.cancel();
  }, [id]);

  return (
    <div
      ref={frame}
      className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted bg-cover bg-center"
      // the card's small photo stays behind until the sharp one is in
      style={card ? { backgroundImage: `url("${card.src}")` } : undefined}
    >
      {children}
    </div>
  );
}
