import type { Metadata } from "next";
import VendorList from "@/components/vendors/VendorList";

export const metadata: Metadata = { title: "Restaurants" };

export default function VendorsPage() {
  return <VendorList />;
}
