import type { Metadata } from "next";
import VendorShop from "@/components/vendors/VendorShop";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

// shop name in the tab and in link previews when the page is shared
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${API_URL}/api/vendors/${id}`, { next: { revalidate: 300 } });
    if (!res.ok) return { title: "Restaurant" };
    const { vendor } = (await res.json()) as { vendor: { name: string; image: string | null; itemCount: number; locations: string[] } };
    const description = `${vendor.itemCount} item${vendor.itemCount === 1 ? "" : "s"} from ${vendor.name}${
      vendor.locations.length ? ` in ${vendor.locations.join(", ")}` : ""
    }. Order on PizzaHub.`;
    return {
      title: vendor.name,
      description,
      openGraph: { title: vendor.name, description, images: vendor.image ? [vendor.image] : undefined },
    };
  } catch {
    return { title: "Restaurant" };
  }
}

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <VendorShop id={id} />;
}
