"use client";

import { Check, Crown, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const plans = [
  {
    key: "free",
    name: "Free",
    price: 0,
    blurb: "Good for trying things out",
    perks: ["Max 3 active menu items", "Basic vendor dashboard", "Order management"],
  },
  {
    key: "premium",
    name: "Premium",
    price: 19,
    blurb: "For shops that want to grow",
    perks: ["Unlimited active items", "Premium vendor badge", "Featured placement on the home page", "All Free features"],
  },
];

export default function Subscription() {
  const { me, reload } = useDashboardMe();
  const [busy, setBusy] = useState(false);
  const [txns, setTxns] = useState<Transaction[] | null>(null);
  const isPremium = me.subscriptionPlan === "premium";

  useEffect(() => {
    api<{ transactions: Transaction[] }>("/api/vendor/transactions", { auth: true })
      .then((d) => setTxns(d.transactions))
      .catch(() => setTxns([]));
  }, []);

  async function upgrade() {
    setBusy(true);
    try {
      const d = await api<{ url: string }>("/api/payments/checkout", { method: "POST", auth: true });
      window.location.href = d.url;
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
    }
  }

  async function cancel() {
    try {
      await api("/api/payments/cancel-subscription", { method: "POST", auth: true });
      toast.success("Subscription cancelled. You're back on the Free plan.");
      // the webhook flips the plan, give it a moment
      setTimeout(() => reload(), 2500);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="Subscription" text={isPremium ? `You're on Premium${me.subscriptionExpiresAt ? `, renews ${shortDate(me.subscriptionExpiresAt)}` : ""}.` : "You're on the Free plan right now."} />

      <div className="grid gap-6 lg:grid-cols-2">
        {plans.map((p) => {
          const current = (p.key === "premium") === isPremium;
          return (
            <div key={p.key} className={cn("relative flex flex-col rounded-3xl border bg-card p-7", p.key === "premium" && "border-primary shadow-lg")}>
              {current && <span className="absolute right-5 top-5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">Current plan</span>}
              <div className="flex items-center gap-2">
                {p.key === "premium" && <Crown className="size-5 text-amber-500" />}
                <h2 className="font-heading text-2xl font-semibold">{p.name}</h2>
              </div>
              <p className="text-sm text-muted-foreground">{p.blurb}</p>
              <p className="mt-5 font-heading text-4xl font-semibold">
                {money(p.price)}<span className="text-base font-normal text-muted-foreground">/month</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-sm"><Check className="size-4 text-primary" /> {perk}</li>
                ))}
              </ul>
              <div className="mt-7">
                {p.key === "premium" && !isPremium && (
                  <Button className="h-11 w-full rounded-full" onClick={upgrade} disabled={busy}>
                    {busy ? <Loader2 className="size-4 animate-spin" /> : <Crown className="size-4" />} Upgrade to Premium
                  </Button>
                )}
                {p.key === "premium" && isPremium && (
                  <ConfirmDialog
                    danger
                    title="Cancel Premium?"
                    text="You'll go back to the Free plan. Items over the 3 item limit stay, but you can't activate new ones."
                    confirmLabel="Cancel subscription"
                    onConfirm={cancel}
                    trigger={<Button variant="outline" className="h-11 w-full rounded-full">Cancel subscription</Button>}
                  />
                )}
                {p.key === "free" && <Button variant="outline" className="h-11 w-full rounded-full" disabled>{isPremium ? "Included in Premium" : "Your plan"}</Button>}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mt-10 font-heading text-xl font-semibold">Payment history</h2>
      <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {txns === null ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Loading...</TableCell></TableRow>
            ) : txns.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No payments yet</TableCell></TableRow>
            ) : (
              txns.map((t) => (
                <TableRow key={t._id}>
                  <TableCell>{shortDate(t.createdAt)}</TableCell>
                  <TableCell className="capitalize">{t.plan}</TableCell>
                  <TableCell>{money(t.amount)}</TableCell>
                  <TableCell><StatusBadge status={t.status} /></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
