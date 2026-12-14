import type { Metadata } from "next";
import OrderDetails from "@/components/customer/OrderDetails";

export const metadata: Metadata = { title: "Order Details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetails id={id} />;
}
