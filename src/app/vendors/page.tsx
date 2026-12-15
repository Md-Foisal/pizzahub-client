import type { Metadata } from "next";
import VendorList from "@/components/vendors/VendorList";

export const metadata: Metadata = {
  title: "Restaurants",
  description: "Pizza shops on PizzaHub with their ratings, delivery areas and full menus.",
  alternates: { canonical: "/vendors" },
};

export default function VendorsPage() {
  return <VendorList />;
}
