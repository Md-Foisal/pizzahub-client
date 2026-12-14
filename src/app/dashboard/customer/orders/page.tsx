import type { Metadata } from "next";
import MyOrders from "@/components/customer/MyOrders";

export const metadata: Metadata = { title: "My Orders" };

export default function Page() {
  return <MyOrders />;
}
