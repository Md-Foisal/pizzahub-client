import type { Metadata } from "next";
import AuthShell from "@/components/auth/AuthShell";
import SignUpForm from "@/components/auth/SignUpForm";

export const metadata: Metadata = { title: "Sign Up" };

export default function SignUpPage() {
  return (
    <AuthShell title="Create your account" text="Order from local shops, or open your own shop on PizzaHub.">
      <SignUpForm />
    </AuthShell>
  );
}
