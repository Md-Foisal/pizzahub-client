"use client";

import { Banknote, CreditCard, Loader2, Lock, TicketPercent, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { money, shortDate, todayInput } from "@/lib/format";
import type { CouponCheck, Me, MenuItem, Order, PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";
import { orderSchema } from "@/lib/validation";
import { playSendoff, preloadSendoff } from "./SendoffHost";

const METHODS = [
  { value: "card" as const, icon: CreditCard, title: "Demo card", text: "4242 4242 4242 4242 · 12/34" },
  { value: "cash" as const, icon: Banknote, title: "Cash on delivery", text: "Pay when your order arrives" },
];

// step 1 is the order form, step 2 is a demo checkout (no real card is charged) or cash
interface Props {
  item: MenuItem;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  // "order again" fills these from a past order, the date stays empty
  initial?: { deliveryAddress?: string; message?: string };
}

export default function OrderDialog({ item, open, onOpenChange, initial }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    deliveryDate: "",
    deliveryAddress: initial?.deliveryAddress ?? "",
    message: initial?.message ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponCheck | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checking, setChecking] = useState(false);

  // the address from their profile, unless they already typed one
  useEffect(() => {
    if (!open || initial?.deliveryAddress) return;
    api<{ user: Me }>("/api/users/me", { auth: true })
      .then(({ user }) => user.address && setForm((f) => (f.deliveryAddress ? f : { ...f, deliveryAddress: user.address! })))
      .catch(() => {
        // no saved address then, they type it
      });
  }, [open, initial?.deliveryAddress]);

  const total = coupon ? coupon.total : item.price;

  // only a preview, the server checks the code again when the order is placed
  async function applyCoupon() {
    const value = code.trim().toUpperCase();
    if (!value) return setCouponError("Enter a coupon code");
    setChecking(true);
    setCouponError("");
    try {
      const d = await api<CouponCheck>("/api/coupons/check", { method: "POST", auth: true, body: { itemId: item._id, code: value } });
      setCoupon(d);
    } catch (e) {
      setCoupon(null);
      setCouponError(errorMessage(e));
      toast.error(errorMessage(e));
    } finally {
      setChecking(false);
    }
  }

  function removeCoupon() {
    setCoupon(null);
    setCode("");
    setCouponError("");
  }

  function next(e: React.FormEvent) {
    e.preventDefault();
    const parsed = orderSchema.safeParse(form);
    const errs: Record<string, string> = {};
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ||= i.message;
    if (form.deliveryDate && form.deliveryDate < todayInput()) errs.deliveryDate = "Delivery date can't be in the past";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStep(2);
    preloadSendoff();
  }

  async function placeOrder() {
    setBusy(true);
    try {
      await api<{ order: Order }>("/api/orders", {
        method: "POST",
        auth: true,
        body: { itemId: item._id, ...form, message: form.message.trim(), paymentMethod: method, ...(coupon ? { couponCode: coupon.code } : {}) },
      });
      toast.success("Order placed! The shop will confirm it soon.");
      onOpenChange(false);
      playSendoff({
        image: item.images?.[0],
        shop: item.vendor?.businessName || item.vendor?.name,
        pizza: !/sides|beverages/i.test(item.category),
      });
      router.push("/dashboard/customer/orders");
    } catch (e) {
      const msg = errorMessage(e);
      toast.error(msg);
      // the coupon got paused or expired meanwhile, drop it so they can retry
      if (/coupon/i.test(msg)) removeCoupon();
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
              <div className="space-y-2">
                <Label htmlFor="coupon">Have a coupon?</Label>
                {coupon ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-green-600/30 bg-green-50 px-3 py-2 text-sm dark:bg-green-500/10">
                    <span className="flex items-center gap-2">
                      <TicketPercent className="size-4 text-green-700 dark:text-green-400" />
                      <span className="font-mono font-semibold">{coupon.code}</span>
                      <span className="text-muted-foreground">
                        {coupon.percent}% off · -{money(coupon.discount)} · now {money(coupon.total)}
                      </span>
                    </span>
                    <Button type="button" variant="ghost" size="icon" className="size-7" onClick={removeCoupon} aria-label="Remove coupon">
                      <X className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      id="coupon"
                      value={code}
                      maxLength={16}
                      onChange={(e) => {
                        setCode(e.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCoupon();
                        }
                      }}
                      placeholder="Coupon code"
                      className="h-11 font-mono uppercase"
                    />
                    <Button type="button" variant="outline" className="h-11 rounded-full px-5" onClick={applyCoupon} disabled={checking}>
                      {checking && <Loader2 className="size-4 animate-spin" />} Apply
                    </Button>
                  </div>
                )}
                {couponError && <p className="text-sm text-destructive">{couponError}</p>}
              </div>
              <Button type="submit" className="h-11 w-full rounded-full">Continue to payment</Button>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-2xl">Checkout</DialogTitle>
              <DialogDescription>
                {method === "cash" ? "Nothing to pay now, keep the cash ready for the door." : "This is a demo payment, no money is taken."}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 rounded-2xl border bg-muted/50 p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Item</span><span className="font-medium">{item.itemName}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="font-medium">{shortDate(form.deliveryDate)}</span></div>
              {coupon && (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-medium">{money(item.price)}</span></div>
                  <div className="flex justify-between text-green-700 dark:text-green-400"><span>Coupon {coupon.code} ({coupon.percent}%)</span><span className="font-medium">-{money(coupon.discount)}</span></div>
                </>
              )}
              <div className="flex justify-between border-t pt-3 text-base"><span>Total</span><span className="font-semibold text-primary">{money(total)}</span></div>
            </div>
            <fieldset className="space-y-2" disabled={busy}>
              <legend className="mb-2 text-sm font-medium">How do you want to pay?</legend>
              {METHODS.map(({ value, icon: Icon, title, text }) => (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                    method === value ? "border-primary bg-secondary" : "hover:bg-accent",
                  )}
                >
                  <input type="radio" name="paymentMethod" value={value} checked={method === value} onChange={() => setMethod(value)} className="size-4 accent-primary" />
                  <span className="flex-1 text-sm">
                    <span className="block font-medium">{title}</span>
                    <span className="block text-muted-foreground">{text}</span>
                  </span>
                  <Icon className="size-5 text-primary" />
                </label>
              ))}
            </fieldset>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-full" onClick={() => setStep(1)} disabled={busy}>Back</Button>
              <Button variant="ember" className="flex-1 rounded-full" onClick={placeOrder} disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : method === "card" && <Lock className="size-4" />}
                {method === "cash" ? "Place order" : `Pay ${money(total)}`}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
