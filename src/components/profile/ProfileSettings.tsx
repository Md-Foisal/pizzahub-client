"use client";

import { Camera, Check, Loader2, Paintbrush, Store } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PremiumMark from "@/components/shared/PremiumMark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { shortDate } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import KitchenTicket from "./KitchenTicket";
import PhotoDialog from "./PhotoDialog";
import TableTop, { CLOTHS } from "./TableTop";

const ABOUT_MAX = 160;
const fields = (me: Me) => ({ name: me.name, businessName: me.businessName || "", address: me.address || "", about: me.about || "" });

function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 border-t py-6 first:border-t-0 first:pt-0 md:grid-cols-[13rem_1fr] md:gap-8">
      <div>
        <Label htmlFor={htmlFor} className="text-base font-semibold">{label}</Label>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function ProfileSettings() {
  const { me, setMe } = useDashboardMe();
  const [form, setForm] = useState(() => fields(me));
  const [busy, setBusy] = useState(false);
  const [google, setGoogle] = useState<boolean | null>(null);
  const vendor = me.role === "vendor";
  const customer = me.role === "customer";

  const saved = fields(me);
  const dirty = (Object.keys(form) as (keyof typeof form)[]).some((k) => form[k].trim() !== saved[k]);
  const shownName = (vendor && form.businessName.trim()) || form.name.trim() || me.name;

  useEffect(() => {
    authClient.listAccounts().then(({ data }) => data && setGoogle(data.some((a) => a.providerId === "google")));
  }, []);

  // closing the tab with half typed changes should ask first
  useEffect(() => {
    if (!dirty) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [dirty]);

  async function patch(body: Partial<Record<keyof Me, string | null>>, done: string) {
    try {
      const d = await api<{ user: Me }>("/api/users/me", { method: "PATCH", body, auth: true });
      setMe(d.user);
      toast.success(done);
      if ("name" in body || "image" in body) {
        // refresh the session so the navbar picks up the new name and photo
        await authClient.getSession({ query: { disableCookieCache: true } });
        authClient.$store.notify("$sessionSignal");
      }
      return d.user;
    } catch (err) {
      toast.error(errorMessage(err));
      return null;
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name should be at least 2 characters");
    setBusy(true);
    const body = {
      name: form.name.trim(),
      ...(vendor && { businessName: form.businessName.trim(), about: form.about.trim() }),
      ...(customer && { address: form.address.trim() }),
    };
    const user = await patch(body, "Profile updated");
    if (user) setForm(fields(user));
    setBusy(false);
  }

  const change = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="sr-only">Profile Settings</h1>

      <TableTop
        cover={me.cover}
        image={me.image}
        name={shownName}
        className="rounded-2xl border shadow-sm sm:min-h-72"
        plateAction={
          <PhotoDialog
            title="Profile photo"
            text={vendor ? "Your logo or your face, customers see it next to every pizza you sell." : "Shops see it on your orders, and it sits next to your reviews."}
            ratio={1}
            width={512}
            round
            onSave={async (image) => !!(await patch({ image }, "Photo updated"))}
            onRemove={me.image ? async () => !!(await patch({ image: null }, "Photo removed")) : undefined}
            trigger={
              <Button size="icon" className="absolute right-1 bottom-1 size-10 rounded-full shadow-md sm:right-2 sm:bottom-2" aria-label="Change profile photo">
                <Camera className="size-[18px]" />
              </Button>
            }
          />
        }
      >
        {/* the name card standing on the table */}
        <div className="slip w-full max-w-sm min-w-0 px-6 pt-5 pb-8 text-center sm:text-left">
          <p className="font-heading text-2xl leading-tight font-semibold break-words md:text-3xl">{shownName}</p>
          <p className="mt-2 text-sm text-[#6b5846]">
            <span className="capitalize">{me.role}</span>
            {me.createdAt && <> since {shortDate(me.createdAt)}</>}
          </p>
          {vendor && me.subscriptionPlan === "premium" && <PremiumMark className="mt-3" />}
        </div>
        <PhotoDialog
          title="Your table"
          text={vendor ? "Customers see this on top of your shop page." : "Pick a tablecloth or use a photo of your own."}
          ratio={5 / 2}
          width={1600}
          onSave={async (cover) => !!(await patch({ cover }, "Cover updated"))}
          trigger={
            <Button variant="outline" size="sm" className="absolute top-3 right-3 bg-card shadow-sm dark:bg-card">
              <Paintbrush className="size-3.5" /> Change cover
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {CLOTHS.map((c) => {
              const on = (me.cover || "tomato") === c.id;
              return (
                <button key={c.id} type="button" aria-pressed={on} onClick={() => !on && patch({ cover: c.id }, `${c.name} it is`)} className="group text-left outline-none">
                  <span className={cn("cloth block h-20 rounded-lg border transition-shadow group-focus-visible:ring-3 group-focus-visible:ring-ring", on ? "ring-2 ring-primary ring-offset-2 ring-offset-popover" : "group-hover:shadow-md")} data-cloth={c.id}>
                    {on && <Check className="absolute right-1.5 bottom-1.5 size-5 rounded-full bg-primary p-1 text-primary-foreground" strokeWidth={3} />}
                  </span>
                  <span className={cn("mt-2 block text-xs", on ? "font-semibold" : "text-muted-foreground")}>{c.name}</span>
                </button>
              );
            })}
          </div>
        </PhotoDialog>
      </TableTop>

      <div className={cn("mt-8 grid gap-10", customer && "lg:grid-cols-[1fr_17rem]")}>
        <form onSubmit={save} noValidate>
          <Row label="Name" hint={vendor ? "Yours, not the shop's" : "Shops see it on your orders"} htmlFor="name">
            <Input id="name" value={form.name} onChange={change("name")} maxLength={60} autoComplete="name" className="h-11 bg-card" />
          </Row>
          {vendor && (
            <>
              <Row label="Restaurant name" hint="On your shop and every pizza" htmlFor="businessName">
                <Input id="businessName" value={form.businessName} onChange={change("businessName")} maxLength={80} autoComplete="organization" className="h-11 bg-card" />
              </Row>
              <Row label="About the shop" hint="A line or two on your shop page" htmlFor="about">
                <Textarea id="about" rows={3} value={form.about} onChange={change("about")} maxLength={ABOUT_MAX} placeholder="What's your oven like? What should people try first?" className="bg-card" />
                <p className="mt-1.5 text-right text-xs text-muted-foreground tabular-nums">{ABOUT_MAX - form.about.length} left</p>
              </Row>
            </>
          )}
          {customer && (
            <Row label="Delivery address" hint="We fill it in when you order, you can still change it there" htmlFor="address">
              <Textarea id="address" rows={2} value={form.address} onChange={change("address")} maxLength={200} autoComplete="street-address" placeholder="House, road, area, city" className="bg-card" />
            </Row>
          )}
          <Row label="Sign in">
            <p className="font-medium break-all">{me.email}</p>
            <p className="mt-1 text-sm text-muted-foreground">{google === null ? "Your email can't be changed" : google ? "You sign in with Google" : "You sign in with your email and password"}</p>
          </Row>
          {vendor && (
            <Row label="Plan">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  <span className="font-medium capitalize">{me.subscriptionPlan}</span>
                  <span className="text-muted-foreground">
                    {me.subscriptionPlan === "premium" ? (me.subscriptionExpiresAt ? `, renews ${shortDate(me.subscriptionExpiresAt)}` : "") : ", up to 3 active items"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm"><Link href="/dashboard/vendor/subscription">Manage plan</Link></Button>
                  <Button asChild variant="outline" size="sm"><Link href={`/vendors/${me.id}`}><Store className="size-4" /> See your shop</Link></Button>
                </div>
              </div>
            </Row>
          )}

          {/* only there when something changed, and it follows the scroll */}
          {dirty && (
            <div className="sticky bottom-4 z-10 mt-2 flex animate-in items-center justify-between gap-3 rounded-lg border bg-popover px-4 py-3 shadow-lg duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none" data-unsaved>
              <p className="text-sm font-medium">Not saved yet</p>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" disabled={busy} onClick={() => setForm(saved)}>Undo</Button>
                <Button type="submit" disabled={busy} className="px-5">
                  {busy && <Loader2 className="size-4 animate-spin" />} Save changes
                </Button>
              </div>
            </div>
          )}
        </form>
        {customer && (
          <aside className="h-fit lg:sticky lg:top-24">
            <KitchenTicket name={form.name} image={me.image} address={form.address} />
          </aside>
        )}
      </div>
    </div>
  );
}
