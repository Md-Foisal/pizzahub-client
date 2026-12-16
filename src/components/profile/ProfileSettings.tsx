"use client";

import { Camera, Check, Paintbrush, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PremiumMark from "@/components/shared/PremiumMark";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { shortDate } from "@/lib/format";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import EditableRow, { Row } from "./EditableRow";
import KitchenTicket from "./KitchenTicket";
import PhotoDialog from "./PhotoDialog";
import TableTop, { CLOTHS, COVER_PHOTOS, coverSrc } from "./TableTop";

const ABOUT_MAX = 160;
const fields = (me: Me) => ({ name: me.name, businessName: me.businessName || "", address: me.address || "", about: me.about || "" });

type Field = keyof ReturnType<typeof fields>;

// one cover in the picker, a drawn cloth or a photo
function CoverChoice({ name, on, onPick, cloth, children }: { name: string; on: boolean; onPick: () => void; cloth?: string; children?: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={() => !on && onPick()} className="group text-left outline-none">
      <span
        className={cn(
          "relative block h-20 rounded-lg border transition-shadow group-focus-visible:ring-3 group-focus-visible:ring-ring",
          cloth && "cloth",
          on ? "ring-2 ring-primary ring-offset-2 ring-offset-popover" : "group-hover:shadow-md",
        )}
        data-cloth={cloth}
      >
        {children}
        {on && <Check className="absolute right-1.5 bottom-1.5 size-5 rounded-full bg-primary p-1 text-primary-foreground" strokeWidth={3} />}
      </span>
      <span className={cn("mt-2 block text-xs", on ? "font-semibold" : "text-muted-foreground")}>{name}</span>
    </button>
  );
}

export default function ProfileSettings() {
  const { me, setMe } = useDashboardMe();
  const [form, setForm] = useState(() => fields(me));
  const [google, setGoogle] = useState<boolean | null>(null);
  const vendor = me.role === "vendor";
  const customer = me.role === "customer";
  const cover = me.cover || "tomato";

  const saved = fields(me);
  const dirty = (Object.keys(form) as Field[]).some((k) => form[k].trim() !== saved[k]);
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

  // every line saves on its own, the others keep what's typed in them
  async function save(key: Field, done: string) {
    const value = form[key].trim();
    if (key === "name" && value.length < 2) {
      toast.error("Name should be at least 2 characters");
      return false;
    }
    const user = value === saved[key] ? me : await patch({ [key]: value }, done);
    if (user) setForm((f) => ({ ...f, [key]: fields(user)[key] }));
    return !!user;
  }

  const line = (key: Field, done: string) => ({
    id: key,
    value: form[key],
    onChange: (v: string) => setForm((f) => ({ ...f, [key]: v })),
    onSave: () => save(key, done),
    onCancel: () => setForm((f) => ({ ...f, [key]: saved[key] })),
  });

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
          text={vendor ? "Customers see this on top of your shop page." : "Pick a tablecloth, a ready photo, or use one of your own."}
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
            {CLOTHS.map((c) => (
              <CoverChoice key={c.id} name={c.name} on={cover === c.id} onPick={() => patch({ cover: c.id }, `${c.name} it is`)} cloth={c.id} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {COVER_PHOTOS.map((c) => (
              <CoverChoice key={c.id} name={c.name} on={cover === c.id} onPick={() => patch({ cover: c.id }, `${c.name} it is`)}>
                <Image src={coverSrc(c.id)} alt="" fill sizes="(max-width: 640px) 45vw, 150px" className="rounded-[inherit] object-cover" />
              </CoverChoice>
            ))}
          </div>
        </PhotoDialog>
      </TableTop>

      <div className={cn("mt-8 grid gap-10", customer && "lg:grid-cols-[1fr_17rem]")}>
        <div>
          <EditableRow {...line("name", "Name saved")} label="Name" hint={vendor ? "Yours, not the shop's" : "Shops see it on your orders"} maxLength={60} autoComplete="name" />
          {vendor && (
            <>
              <EditableRow
                {...line("businessName", "Restaurant name saved")}
                label="Restaurant name"
                hint="On your shop and every pizza"
                empty="Give your shop a name"
                maxLength={80}
                autoComplete="organization"
              />
              <EditableRow
                {...line("about", "Intro saved")}
                label="About the shop"
                hint="A line or two on your shop page"
                empty="Nothing here yet. Tell people about your oven"
                placeholder="What's your oven like? What should people try first?"
                maxLength={ABOUT_MAX}
                rows={3}
                counter
              />
            </>
          )}
          {customer && (
            <EditableRow
              {...line("address", "Address saved")}
              label="Delivery address"
              hint="We fill it in when you order, you can still change it there"
              empty="No address yet"
              placeholder="House, road, area, city"
              maxLength={200}
              autoComplete="street-address"
              rows={2}
            />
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
        </div>
        {customer && (
          <aside className="h-fit lg:sticky lg:top-24">
            <KitchenTicket name={form.name} image={me.image} address={form.address} />
          </aside>
        )}
      </div>
    </div>
  );
}
