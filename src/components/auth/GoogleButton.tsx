"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23" />
      <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38" />
    </svg>
  );
}

// google users land on /welcome first, there they pick or confirm the role
export default function GoogleButton({ role, redirect, label = "Continue with Google" }: { role?: string; redirect?: string; label?: string }) {
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    const q = new URLSearchParams();
    if (role) q.set("role", role);
    if (redirect) q.set("redirect", redirect);
    sessionStorage.setItem("ph-google", "1");
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `/welcome${q.size ? `?${q}` : ""}`,
      errorCallbackURL: "/signin?error=google",
    });
    if (error) {
      toast.error(error.message || "Google sign in failed");
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="outline" className="h-11 w-full rounded-full" onClick={go} disabled={busy}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
      {label}
    </Button>
  );
}
