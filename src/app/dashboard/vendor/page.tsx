import type { Metadata } from "next";
import VendorOverview from "@/components/vendor/VendorOverview";

export const metadata: Metadata = { title: "Vendor Overview" };

export default function Page() {
  return <VendorOverview />;
}
