"use client";

import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { dateTime, initials, money } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export default function Transactions() {
  const [txns, setTxns] = useState<Transaction[] | null>(null);

  useEffect(() => {
    api<{ transactions: Transaction[] }>("/api/admin/transactions", { auth: true })
      .then((d) => setTxns(d.transactions))
      .catch((e) => {
        toast.error(errorMessage(e));
        setTxns([]);
      });
  }, []);

  const paid = txns?.filter((t) => t.status === "paid").reduce((s, t) => s + t.amount, 0) || 0;

  return (
    <>
      <PageHeader title="Transactions" text="Vendor subscription payments from Stripe.">
        <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium"><Lock className="size-3.5" /> Read only</span>
      </PageHeader>
      <p className="mb-4 text-sm text-muted-foreground">Total collected: <span className="font-semibold text-foreground">{money(paid)}</span></p>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vendor</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {txns === null ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Loading transactions...</TableCell></TableRow>
            ) : txns.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No transactions yet</TableCell></TableRow>
            ) : (
              txns.map((t) => (
                <TableRow key={t._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarImage src={t.vendor?.image || undefined} alt={t.vendor?.name} />
                        <AvatarFallback>{initials(t.vendor?.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="max-w-48 truncate font-medium">{t.vendor?.businessName || t.vendor?.name || "Unknown"}</p>
                        <p className="max-w-48 truncate text-xs text-muted-foreground">{t.vendor?.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{t.plan}</TableCell>
                  <TableCell>{money(t.amount)}</TableCell>
                  <TableCell><StatusBadge status={t.status} /></TableCell>
                  <TableCell className="text-sm">{dateTime(t.createdAt)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
