"use client";

import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import ImageUploader from "@/components/shared/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, errorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { shortDate } from "@/lib/format";
import type { Me } from "@/lib/types";

export default function ProfileSettings() {
  const { me, setMe } = useDashboardMe();
  const [name, setName] = useState(me.name);
  const [businessName, setBusinessName] = useState(me.businessName || "");
  const [image, setImage] = useState<string[]>(me.image ? [me.image] : []);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error("Name should be at least 2 characters");
    setBusy(true);
    try {
      const body: Record<string, string | null> = { name: name.trim(), image: image[0] || null };
      if (me.role === "vendor") body.businessName = businessName.trim();
      const d = await api<{ user: Me }>("/api/users/me", { method: "PATCH", body, auth: true });
      setMe(d.user);
      // refresh the session so the navbar picks up the new name and photo
      await authClient.getSession({ query: { disableCookieCache: true } });
      authClient.$store.notify("$sessionSignal");
      toast.success("Profile updated");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Profile Settings" text="Update how you show up on PizzaHub." />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={save} className="space-y-5 rounded-2xl border bg-card p-6 lg:col-span-2" noValidate>
          <div className="space-y-2">
            <Label>Profile image <span className="text-muted-foreground">(optional)</span></Label>
            <ImageUploader value={image} onChange={setImage} max={1} round label="Change" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
          </div>
          {me.role === "vendor" && (
            <div className="space-y-2">
              <Label htmlFor="businessName">Restaurant name</Label>
              <Input id="businessName" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Shown on your menu items" className="h-11" />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={me.email} disabled className="h-11" />
          </div>
          <Button type="submit" disabled={busy} className="rounded-full px-8">
            {busy && <Loader2 className="size-4 animate-spin" />} Save changes
          </Button>
        </form>
        <aside className="h-fit space-y-3 rounded-2xl border bg-card p-6 text-sm">
          <h2 className="font-heading text-lg font-semibold">Account</h2>
          <p className="flex justify-between"><span className="text-muted-foreground">Role</span><span className="font-medium capitalize">{me.role}</span></p>
          {me.role === "vendor" && (
            <p className="flex justify-between"><span className="text-muted-foreground">Plan</span><span className="font-medium capitalize">{me.subscriptionPlan}</span></p>
          )}
          {me.subscriptionExpiresAt && me.subscriptionPlan === "premium" && (
            <p className="flex justify-between"><span className="text-muted-foreground">Renews</span><span className="font-medium">{shortDate(me.subscriptionExpiresAt)}</span></p>
          )}
          <p className="flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" /> Role and plan can&apos;t be changed from here.
          </p>
        </aside>
      </div>
    </>
  );
}
