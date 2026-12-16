"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { clearToken } from "@/lib/api";
import { signIn } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/format";
import GoogleButton from "./GoogleButton";

export default function SignInForm() {
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (params.get("error")) toast.error("Google sign in didn't work, please try again");
  }, [params]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email";
    if (!password) next.password = "Password is required";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    const { data, error } = await signIn.email({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      toast.error(
        error.status === 401
          ? "Email or password is wrong"
          : error.status === 429
            ? "Too many tries, wait a few seconds and try again"
            : error.message || "Sign in failed, please try again",
      );
      return;
    }
    clearToken();
    const user = data?.user as { name?: string; role?: string } | undefined;
    toast.success(`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`);
    // only follow a local redirect
    const target = redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : dashboardPath(user?.role);
    // full page load so the new session cookie is picked up everywhere
    window.location.replace(target);
  }

  return (
    <div className="space-y-6">
      <GoogleButton redirect={redirect || undefined} />
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <Separator className="flex-1" /> or with email <Separator className="flex-1" />
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="h-11" aria-invalid={!!errors.email} />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className="h-11 pr-11" aria-invalid={!!errors.password} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center text-muted-foreground" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
        </div>
        <Button type="submit" className="h-11 w-full rounded-full" disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />} Sign In
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        New to PizzaHub?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
