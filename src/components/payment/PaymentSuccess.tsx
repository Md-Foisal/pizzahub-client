"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import PremiumMark from "@/components/shared/PremiumMark";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { money } from "@/lib/format";
import type { Me } from "@/lib/types";

interface SessionInfo {
  status: string;
  paymentStatus: string;
  plan: string;
  amount: number;
}

export default function PaymentSuccess() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [premium, setPremium] = useState(false);
  const [fetchError, setError] = useState("");
  const error = sessionId ? fetchError : "No payment session found in the link.";

  useEffect(() => {
    if (!sessionId) return;
    api<SessionInfo>(`/api/payments/session/${sessionId}`, { auth: true })
      .then(setInfo)
      .catch((e) => setError(errorMessage(e)));
  }, [sessionId]);

  // premium is switched on by the stripe webhook, not by this page, so we just wait for it
  useEffect(() => {
    if (!info || info.paymentStatus !== "paid") return;
    let tries = 0;
    let stop = false;
    async function check() {
      tries++;
      try {
        const d = await api<{ user: Me }>("/api/users/me", { auth: true });
        if (d.user.subscriptionPlan === "premium") {
          setPremium(true);
          return;
        }
      } catch {
        // ignore, try again
      }
      if (!stop && tries < 10) setTimeout(check, 2000);
    }
    check();
    return () => {
      stop = true;
    };
  }, [info]);

  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-sm">
        {error ? (
          <>
            <h1 className="font-heading text-3xl font-semibold">Hmm, something&apos;s off</h1>
            <p className="mt-2 text-muted-foreground">{error}</p>
          </>
        ) : !info ? (
          <Loader2 className="mx-auto size-8 animate-spin text-primary" />
        ) : (
          <>
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-green-600/10 text-green-600">
              <CheckCircle2 className="size-9" />
            </div>
            <h1 className="mt-5 font-heading text-3xl font-semibold">Payment successful</h1>
            <p className="mt-2 text-muted-foreground">
              You paid {money(info.amount)} for the <span className="font-semibold capitalize">{info.plan}</span> plan. Thanks for backing PizzaHub!
            </p>
            <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-secondary/60 p-4 text-sm">
              {premium ? (
                <>
                  <PremiumMark /> is active on your shop now
                </>
              ) : (
                <>
                  <Loader2 className="size-4 animate-spin" /> Confirming with Stripe, this takes a few seconds...
                </>
              )}
            </div>
          </>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full"><Link href="/dashboard/vendor/subscription">Go to subscription</Link></Button>
          <Button asChild variant="outline" className="rounded-full"><Link href="/dashboard/vendor/items/new">Add more items</Link></Button>
        </div>
      </div>
    </div>
  );
}
