import type { Metadata } from "next";
import ItemDetails from "@/components/menu/ItemDetails";

export const metadata: Metadata = { title: "Item Details" };

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ItemDetails id={id} />;
}
