"use client";

import { ChefHat, Loader2, ShoppingBag } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMe } from "@/hooks/useMe";
import { api, errorMessage } from "@/lib/api";
import { dashboardPath } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

function safe(path: string | null) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : null;
}

// google sign ins come here once so they can choose vendor or customer
export default function WelcomeRole() {
  const router = useRouter();
  const params = useSearchParams();
  const { me, loading, error } = useMe();
  const [role, setRole] = useState<"customer" | "vendor">(params.get("role") === "vendor" ? "vendor" : "customer");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!me) return;
    if (me.roleLocked || me.role === "admin") {
      if (sessionStorage.getItem("ph-google")) {
        toast.success(`Welcome back, ${me.name.split(" ")[0]}!`);
        sessionStorage.removeItem("ph-google");
      }
      router.replace(safe(params.get("redirect")) || dashboardPath(me.role));
    }
  }, [me, params, router]);

  async function confirm() {
    setBusy(true);
    try {
      const d = await api<{ user: Me }>("/api/users/me/role", { method: "POST", body: { role }, auth: true });
      sessionStorage.removeItem("ph-google");
      toast.success(role === "vendor" ? "Shop account ready, welcome aboard!" : "You're all set, happy eating!");
      window.location.replace(safe(params.get("redirect")) || dashboardPath(d.user.role));
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
    }
  }

  if (loading || (me && (me.roleLocked || me.role === "admin"))) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !me) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-muted-foreground">{error?.message || "Couldn't load your account"}</p>
        <Button className="mt-4 rounded-full" onClick={() => location.reload()}>Try again</Button>
      </div>
    );
  }

  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 shadow-sm">
        <h1 className="font-heading text-3xl font-semibold">Hi {me.name.split(" ")[0]}, one last thing</h1>
        <p className="mt-2 text-muted-foreground">How will you use PizzaHub? You can&apos;t change this later, so pick the right one.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            { value: "customer" as const, title: "Customer", text: "Order pizza", icon: ShoppingBag },
            { value: "vendor" as const, title: "Vendor", text: "Sell pizza", icon: ChefHat },
          ].map(({ value, title, text, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className={cn("rounded-2xl border p-5 text-left transition-colors", role === value ? "border-primary bg-secondary ring-1 ring-primary" : "hover:bg-accent")}
            >
              <Icon className="size-6 text-primary" />
              <p className="mt-3 font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </button>
          ))}
        </div>
        <Button className="mt-6 h-11 w-full rounded-full" onClick={confirm} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />} Continue as {role}
        </Button>
      </div>
    </div>
  );
}
