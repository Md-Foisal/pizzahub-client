"use client";

import { LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BoxIcon, CardIcon, HomeIcon, PeopleIcon, ShopIcon, SliceIcon } from "@/components/shared/PrintIcons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { clearToken } from "@/lib/api";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardPath, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

type NavLink = { href: string; label: string; Icon: typeof HomeIcon };

function roleLinks(role?: string | null): NavLink[] {
  if (role === "vendor")
    return [
      { href: "/dashboard/vendor/items", label: "My Menu", Icon: CardIcon },
      { href: "/dashboard/vendor/orders", label: "Orders", Icon: BoxIcon },
    ];
  if (role === "admin")
    return [
      { href: "/dashboard/admin/items", label: "Review Items", Icon: CardIcon },
      { href: "/dashboard/admin/users", label: "Users", Icon: PeopleIcon },
    ];
  return [{ href: "/dashboard/customer/orders", label: "My Orders", Icon: BoxIcon }];
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const user = session?.user as { role?: string; name: string; image?: string | null; email: string } | undefined;
  const links: NavLink[] = [
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/menu", label: "Browse Menu", Icon: SliceIcon },
    { href: "/vendors", label: "Restaurants", Icon: ShopIcon },
    ...(user ? roleLinks(user.role) : []),
  ];

  async function handleLogout() {
    await signOut();
    clearToken();
    toast.success("You're logged out");
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                  isActive(l.href) && "bg-secondary text-secondary-foreground",
                )}
              >
                {/* no room for them next to five links on a tablet */}
                <l.Icon className="hidden lg:block" />
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="rounded-full ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open profile menu">
                  <Avatar className="size-9 border">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback>{initials(user.name)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="flex items-center gap-3">
                  <Avatar className="size-9">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback>{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{user.name}</p>
                    <p className="truncate text-xs font-normal text-muted-foreground capitalize">{user.role || "customer"}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={dashboardPath(user.role)}>
                    <LayoutDashboard /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <Settings /> Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} variant="destructive">
                  <LogOut /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" asChild>
                <Link href="/signin">Sign In</Link>
              </Button>
              <Button asChild className="rounded-full">
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </nav>

      {open && (
        <div className="border-t bg-background md:hidden">
          <ul className="container-x flex flex-col gap-1 py-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={cn("flex items-center gap-3 rounded-lg px-3 py-2 font-medium hover:bg-accent", isActive(l.href) && "bg-secondary")}
                >
                  <l.Icon className="size-5" />
                  {l.label}
                </Link>
              </li>
            ))}
            {!user && !isPending && (
              <li className="mt-2 grid grid-cols-2 gap-2">
                <Button variant="outline" asChild>
                  <Link href="/signin" onClick={() => setOpen(false)}>Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup" onClick={() => setOpen(false)}>Sign Up</Link>
                </Button>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
