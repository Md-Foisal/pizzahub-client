import type { Metadata } from "next";
import VendorOrders from "@/components/vendor/VendorOrders";

export const metadata: Metadata = { title: "Customer Orders" };

export default function Page() {
  return <VendorOrders />;
}
