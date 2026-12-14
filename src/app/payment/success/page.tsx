import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentSuccess from "@/components/payment/PaymentSuccess";

export const metadata: Metadata = { title: "Payment Success" };

export default function Page() {
  return (
    <Suspense>
      <PaymentSuccess />
    </Suspense>
  );
}
