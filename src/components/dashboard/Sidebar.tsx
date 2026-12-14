"use client";

import { Crown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePendingOrders } from "@/components/vendor/usePendingOrders";
import { dashLinks } from "./nav";

export default function Sidebar({ me, onNavigate }: { me: Me; onNavigate?: () => void }) {
  const pathname = usePathname();
  const links = dashLinks[me.role] || dashLinks.customer;
  // only vendors poll for new orders
  const pending = usePendingOrders(me.role === "vendor");
  // the most specific link wins, so /items/new doesn't also light up /items
  const active = links
    .filter((l) => pathname === l.href || pathname.startsWith(l.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b p-5">
        <Avatar className="size-11 border">
          <AvatarImage src={me.image || undefined} alt={me.name} />
          <AvatarFallback>{initials(me.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{me.name}</p>
          <div className="mt-0.5 flex items-center gap-1.5">
            <Badge variant="secondary" className="capitalize">{me.role}</Badge>
            {me.role === "vendor" && me.subscriptionPlan === "premium" && (
              <Badge className="gap-1 bg-amber-400 text-amber-950 hover:bg-amber-400"><Crown className="size-3" /> Premium</Badge>
            )}
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map(({ href, label, icon: Icon, badge }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active === href ? "bg-primary text-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent",
            )}
          >
            <Icon className="size-4" /> {label}
            {badge === "pendingOrders" && pending > 0 && (
              <span
                className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1.5 text-[11px] font-semibold leading-none text-white"
                aria-label={`${pending} pending order${pending === 1 ? "" : "s"}`}
              >
                {pending > 99 ? "99+" : pending}
              </span>
            )}
          </Link>
        ))}
      </nav>
      {me.businessName && <p className="border-t p-5 text-xs text-muted-foreground">Shop: <span className="font-medium text-foreground">{me.businessName}</span></p>}
    </div>
  );
}
