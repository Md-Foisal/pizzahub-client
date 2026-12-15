import type { Metadata } from "next";
import VendorShop from "@/components/vendors/VendorShop";
import { areas, getShopPreview } from "@/lib/preview";

// shop name in the tab and in link previews when the page is shared
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const shop = await getShopPreview(id);
  if (!shop) return { title: "Restaurant" };
  const { vendor } = shop;
  const where = vendor.locations.length ? ` in ${areas(vendor)}` : "";
  return {
    title: vendor.name,
    description: `${vendor.itemCount} item${vendor.itemCount === 1 ? "" : "s"} from ${vendor.name}${where}. Order on PizzaHub.`,
    alternates: { canonical: `/vendors/${id}` },
  };
}

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VendorShop id={id} />;
}
