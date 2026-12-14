"use client";

import { Loader2, TicketPercent, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { shortDate, todayInput } from "@/lib/format";
import type { Coupon } from "@/lib/types";

const empty = { code: "", percent: "10", expiresAt: "" };

const isExpired = (c: Coupon) => !!c.expiresAt && new Date(c.expiresAt).getTime() <= Date.now();

export default function Coupons() {
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ coupons: Coupon[] }>("/api/vendor/coupons", { auth: true })
      .then((d) => setCoupons(d.coupons))
      .catch((e) => {
        toast.error(errorMessage(e));
        setCoupons([]);
      });
  }, []);

  // same rules as the server, just so people see the problem right away
  function check() {
    const errs: Record<string, string> = {};
    const code = form.code.trim().toUpperCase();
    const percent = Number(form.percent);
    if (!/^[A-Z0-9]{4,16}$/.test(code)) errs.code = "Code must be 4-16 letters or numbers";
    if (!Number.isInteger(percent) || percent < 5 || percent > 50) errs.percent = "Discount must be a whole number from 5 to 50";
    if (form.expiresAt && form.expiresAt < todayInput()) errs.expiresAt = "Expiry date can't be in the past";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!check()) return;
    setBusy(true);
    try {
      const d = await api<{ coupon: Coupon }>("/api/vendor/coupons", {
        method: "POST",
        auth: true,
        body: { code: form.code.trim().toUpperCase(), percent: Number(form.percent), expiresAt: form.expiresAt || undefined },
      });
      setCoupons((list) => [d.coupon, ...(list || [])]);
      setForm(empty);
      toast.success(`Coupon ${d.coupon.code} created`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(c: Coupon, active: boolean) {
    try {
      const d = await api<{ coupon: Coupon }>(`/api/vendor/coupons/${c._id}`, { method: "PATCH", auth: true, body: { active } });
      setCoupons((list) => list?.map((x) => (x._id === c._id ? d.coupon : x)) || null);
      toast.success(active ? `${c.code} is active` : `${c.code} is paused`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function remove(c: Coupon) {
    try {
      await api(`/api/vendor/coupons/${c._id}`, { method: "DELETE", auth: true });
      setCoupons((list) => list?.filter((x) => x._id !== c._id) || null);
      toast.success("Coupon deleted");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Coupons" text="Discount codes customers can use on any of your items." />

      <form onSubmit={create} noValidate className="mb-6 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
        <div className="space-y-2">
          <Label htmlFor="code">Code</Label>
          <Input
            id="code"
            value={form.code}
            maxLength={16}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })}
            placeholder="PIZZA10"
            className="h-11 font-mono uppercase"
          />
          {errors.code && <p className="text-sm text-destructive">{errors.code}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="percent">Discount (%)</Label>
          <Input id="percent" type="number" min={5} max={50} step={1} value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} className="h-11" />
          {errors.percent && <p className="text-sm text-destructive">{errors.percent}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="expiresAt">Expires on <span className="text-muted-foreground">(optional)</span></Label>
          <Input id="expiresAt" type="date" min={todayInput()} value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="h-11" />
          {errors.expiresAt && <p className="text-sm text-destructive">{errors.expiresAt}</p>}
        </div>
        <div className="space-y-2">
          <Label className="invisible hidden lg:block">Create</Label>
          <Button type="submit" className="h-11 w-full rounded-full" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <TicketPercent className="size-4" />} Create coupon
          </Button>
        </div>
      </form>

      {coupons === null ? (
        <Skeleton className="h-60 rounded-2xl" />
      ) : coupons.length === 0 ? (
        <EmptyState title="No coupons yet" text="Create a code above and share it with your customers." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Uses</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Delete</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-mono font-semibold">{c.code}</TableCell>
                  <TableCell>{c.percent}% off</TableCell>
                  <TableCell>
                    {c.expiresAt ? (
                      <span className="flex items-center gap-2">
                        {shortDate(c.expiresAt)}
                        {isExpired(c) && <StatusBadge status="expired" />}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Never</span>
                    )}
                  </TableCell>
                  <TableCell>{c.uses}</TableCell>
                  <TableCell>
                    <Switch checked={c.active} onCheckedChange={(v) => toggle(c, v)} aria-label={`Toggle ${c.code}`} />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <ConfirmDialog
                        danger
                        title="Delete this coupon?"
                        text={`Customers won't be able to use ${c.code} anymore. Past orders keep their discount.`}
                        confirmLabel="Delete"
                        onConfirm={() => remove(c)}
                        trigger={<Button variant="ghost" size="icon" className="text-destructive" aria-label="Delete coupon"><Trash2 className="size-4" /></Button>}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
