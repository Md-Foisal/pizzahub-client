import type { Metadata } from "next";
import ItemDetails from "@/components/menu/ItemDetails";
import { getItemPreview, shopName, shorten } from "@/lib/preview";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const item = await getItemPreview((await params).id);
  if (!item) return { title: "Item Details" };
  return { title: `${item.itemName} from ${shopName(item)}`, description: shorten(item.description) };
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ItemDetails id={id} />;
}
