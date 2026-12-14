"use client";

import { Ban, Loader2, Menu } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useMe } from "@/hooks/useMe";
import { signOut } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath } from "@/lib/format";
import { MeContext } from "./MeContext";
import Sidebar from "./Sidebar";

// which role a dashboard url belongs to, null means any logged in user
function roleFor(pathname: string) {
  const part = pathname.split("/")[2];
  return part === "admin" || part === "vendor" || part === "customer" ? part : null;
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { me, loading, error, reload, setMe } = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const needed = roleFor(pathname);
  const wrongRole = !!me && !!needed && me.role !== needed;
  const blocked = me?.isBlocked || error?.code === "BLOCKED";

  useEffect(() => {
    if (error?.status === 401) router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
  }, [error, pathname, router]);

  useEffect(() => {
    // someone typed another role's url, send them to their own dashboard
    if (wrongRole && me) router.replace(dashboardPath(me.role));
    if (me && pathname === "/dashboard") router.replace(dashboardPath(me.role));
  }, [wrongRole, me, pathname, router]);

  if (blocked) {
    return (
      <div className="container-x flex min-h-[70vh] items-center justify-center">
        <div className="max-w-md text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive"><Ban className="size-8" /></div>
          <h1 className="mt-5 font-heading text-3xl font-semibold">Your account is blocked</h1>
          <p className="mt-2 text-muted-foreground">An admin has blocked this account, so dashboard features are off. Contact support if you think this is a mistake.</p>
          <Button
            className="mt-6 rounded-full"
            onClick={async () => {
              await signOut();
              clearToken();
              router.push("/");
              router.refresh();
            }}
          >
            Log out
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !me || wrongRole || pathname === "/dashboard") {
    if (error && error.status !== 401) {
      return (
        <div className="container-x py-20 text-center">
          <p className="text-muted-foreground">{error.message}</p>
          <Button className="mt-4 rounded-full" onClick={() => reload()}>Try again</Button>
        </div>
      );
    }
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <MeContext.Provider value={{ me, reload, setMe }}>
      <div className="flex min-h-[calc(100vh-4rem)] w-full">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r bg-sidebar lg:block">
          <Sidebar me={me} />
        </aside>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="w-72 bg-sidebar p-0">
            <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
            <Sidebar me={me} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 border-b px-4 py-2 lg:hidden">
            <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
              <Menu className="size-4" /> Menu
            </Button>
          </div>
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </MeContext.Provider>
  );
}
