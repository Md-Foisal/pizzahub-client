import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Sign In" };

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" text="Sign in to order, track your pies or run your shop.">
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
