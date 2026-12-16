"use client";

import { usePathname } from "next/navigation";

// which light a page gets. home is missing on purpose, its hero brings its own
function roomOf(path: string) {
  if (path.startsWith("/menu") || path.startsWith("/payment")) return "counter";
  if (path.startsWith("/vendors")) return "window";
  if (["/signin", "/signup", "/welcome"].includes(path)) return "evening";
  if (path.startsWith("/dashboard")) return "office";
  return null;
}

export default function RoomLight() {
  const room = roomOf(usePathname());
  return room && <div aria-hidden className="room-light" data-room={room} />;
}
