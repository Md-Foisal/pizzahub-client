import type { Metadata } from "next";
import { Suspense } from "react";
import WelcomeRole from "@/components/auth/WelcomeRole";

export const metadata: Metadata = { title: "Welcome" };

export default function WelcomePage() {
  return (
    <Suspense>
      <WelcomeRole />
    </Suspense>
  );
}
