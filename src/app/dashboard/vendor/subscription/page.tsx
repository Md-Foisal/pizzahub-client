import type { Metadata } from "next";
import Subscription from "@/components/vendor/Subscription";

export const metadata: Metadata = { title: "Subscription" };

export default function Page() {
  return <Subscription />;
}
