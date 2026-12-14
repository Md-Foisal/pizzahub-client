import type { Metadata } from "next";
import CustomerOverview from "@/components/customer/CustomerOverview";

export const metadata: Metadata = { title: "Customer Overview" };

export default function Page() {
  return <CustomerOverview />;
}
