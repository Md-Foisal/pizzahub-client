"use client";

import Link from "next/link";
import { rememberCard } from "@/lib/takeoff";
import type { MenuItem } from "@/lib/types";

// link from a menu card to its item page, notes where the photo is on screen first
export default function ItemLink({ item, children, ...props }: { item: MenuItem; children: React.ReactNode } & Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      {...props}
      href={`/menu/${item._id}`}
      onNavigate={() => rememberCard(item, document.querySelector<HTMLImageElement>(`[data-card="${item._id}"] [data-photo] img`))}
    >
      {children}
    </Link>
  );
}
