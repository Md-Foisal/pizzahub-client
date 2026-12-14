"use client";

import { CreditCard, Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { money, shortDate, todayInput } from "@/lib/format";
import type { MenuItem, Order } from "@/lib/types";
import { orderSchema } from "@/lib/validation";

// step 1 is the order form, step 2 is a demo checkout (no real card is charged)
export default function OrderDialog({ item, open, onOpenChange }: { item: MenuItem; open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({ deliveryDate: "", deliveryAddress: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function next(e: React.FormEvent) {
    e.preventDefault();
    const parsed = orderSchema.safeParse(form);
    const errs: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ||= i.message;
    if (form.deliveryDate && form.deliveryDate < todayInput()) errs.deliveryDate = "Delivery date can't be in the past";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStep(2);
  }

  async function pay() {
    setBusy(true);
    try {
      await api<{ order: Order }>("/api/orders", {
        method: "POST",
        auth: true,
        body: { itemId: item._id, ...form, message: form.message.trim() },
      });
      toast.success("Order placed! The shop will confirm it soon.");
      onOpenChange(false);
      router.push("/dashboard/customer/orders");
    } catch (e) {
      toast.error(errorMessage(e));
      setStep(1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setStep(1);
      }}
    >
      <DialogContent className="sm:max-w-md">
        {step === 1 ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-2xl">Order {item.itemName}</DialogTitle>
              <DialogDescription>{money(item.price)} from {item.vendor?.businessName || item.vendor?.name}</DialogDescription>
            </DialogHeader>
            <form onSubmit={next} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="deliveryDate">Delivery Date</Label>
                <Input id="deliveryDate" type="date" min={todayInput()} value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} className="h-11" />
                {errors.deliveryDate && <p className="text-sm text-destructive">{errors.deliveryDate}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Textarea id="deliveryAddress" rows={2} value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} placeholder="House, road, area, city" />
                {errors.deliveryAddress && <p className="text-sm text-destructive">{errors.deliveryAddress}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message / Special Instructions <span className="text-muted-foreground">(optional)</span></Label>
                <Textarea id="message" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Extra cheese, no onion, ring the bell twice..." />
              </div>
              <Button type="submit" className="h-11 w-full rounded-full">Continue to payment</Button>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-2xl">Checkout</DialogTitle>
              <DialogDescription>This is a demo payment, no money is taken.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 rounded-2xl border bg-muted/50 p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Item</span><span className="font-medium">{item.itemName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="font-medium">{shortDate(form.deliveryDate)}</span></div>
              <div className="flex justify-between border-t pt-3 text-base"><span>Total</span><span className="font-semibold text-primary">{money(item.price)}</span></div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border p-4">
              <CreditCard className="size-5 text-primary" />
              <div className="text-sm">
                <p className="font-medium">Demo card</p>
                <p className="text-muted-foreground">4242 4242 4242 4242 · 12/34</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => setStep(1)} disabled={busy}>Back</Button>
              <Button className="flex-1 rounded-full" onClick={pay} disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Pay {money(item.price)}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
