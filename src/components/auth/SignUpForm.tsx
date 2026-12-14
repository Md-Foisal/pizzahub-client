"use client";

import { Check, ChefHat, Eye, EyeOff, Loader2, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import ImageUploader from "@/components/shared/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { clearToken } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/format";
import { cn } from "@/lib/utils";
import { passwordRules, signUpSchema } from "@/lib/validation";
import GoogleButton from "./GoogleButton";

type Role = "customer" | "vendor";

const roles: { value: Role; title: string; text: string; icon: typeof ChefHat }[] = [
  { value: "customer", title: "Customer", text: "I want to order pizza", icon: ShoppingBag },
  { value: "vendor", title: "Vendor", text: "I run a pizza shop", icon: ChefHat },
];

export default function SignUpForm() {
  const [form, setForm] = useState({ name: "", email: "", password: "", businessName: "" });
  const [role, setRole] = useState<Role>("customer");
  const [image, setImage] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = signUpSchema.safeParse({ ...form, role });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setErrors({});
    setBusy(true);
    const { error } = await signUp.email({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      image: image[0] || undefined,
      accountType: role,
      businessName: role === "vendor" ? form.businessName.trim() || undefined : undefined,
    });
    setBusy(false);
    if (error) {
      toast.error(error.code === "USER_ALREADY_EXISTS" || error.status === 422 ? "That email already has an account, try signing in" : error.message || "Sign up failed");
      return;
    }
    clearToken();
    toast.success(role === "vendor" ? "Your shop account is ready! Add your first item." : "Account created, let's find you a pizza!");
    window.location.replace(dashboardPath(role));
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
        {roles.map(({ value, title, text, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={role === value}
            onClick={() => setRole(value)}
            className={cn(
              "rounded-2xl border p-4 text-left transition-colors",
              role === value ? "border-primary bg-secondary ring-1 ring-primary" : "bg-card hover:bg-accent",
            )}
          >
            <Icon className={cn("size-5", role === value ? "text-primary" : "text-muted-foreground")} />
            <p className="mt-2 font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground">{text}</p>
          </button>
        ))}
      </div>

      <GoogleButton role={role} label={`Sign up with Google as ${role}`} />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" /> or with email <Separator className="flex-1" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" value={form.name} onChange={set("name")} placeholder="Your name" className="h-11" aria-invalid={!!errors.name} />
          {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
        </div>
        {role === "vendor" && (
          <div className="space-y-2">
            <Label htmlFor="businessName">Restaurant name <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="businessName" value={form.businessName} onChange={set("businessName")} placeholder="e.g. Napoli Corner" className="h-11" />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="you@example.com" className="h-11" aria-invalid={!!errors.email} />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="new-password" value={form.password} onChange={set("password")} placeholder="Make a strong one" className="h-11 pr-11" aria-invalid={!!errors.password} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <ul className="grid gap-1 text-xs sm:grid-cols-3">
            {passwordRules.map((r) => {
              const ok = r.test(form.password);
              return (
                <li key={r.label} className={cn("flex items-center gap-1", ok ? "text-green-600 dark:text-green-400" : "text-muted-foreground")}>
                  {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />} {r.label}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="space-y-2">
          <Label>Profile Image <span className="text-muted-foreground">(optional, you can skip)</span></Label>
          <ImageUploader value={image} onChange={setImage} max={1} round label="Add photo" />
        </div>
        <Button type="submit" className="h-11 w-full rounded-full" disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />} Create account
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/signin" className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
