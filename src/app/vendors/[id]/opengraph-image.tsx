import { ogSize, previewImage } from "@/lib/og";
import { areas, getShopPreview, getShops } from "@/lib/preview";

export const alt = "Pizza shop on PizzaHub";
export const size = ogSize;
export const contentType = "image/jpeg";

// drawn during the build, so whatsapp and facebook get it right away. prices and names refresh every few minutes,
// something new gets its picture the first time it's shared
export async function generateStaticParams() {
  return (await getShops()).map((shop) => ({ id: shop._id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = await getShopPreview(id);
  if (!shop) {
    return previewImage({ eyebrow: "Local pizza shops", title: "Restaurants on PizzaHub", text: "Every shop has its own page with its full menu." });
  }
  const { vendor, items } = shop;
  return previewImage({
    eyebrow: "Pizza shop on PizzaHub",
    title: vendor.name,
    text: vendor.locations.length ? `Delivers in ${areas(vendor)}` : "See the full menu and order for the day you want.",
    badges: [
      `${vendor.itemCount} ${vendor.itemCount === 1 ? "item" : "items"}`,
      ...(vendor.ratingCount ? [`${vendor.ratingAvg} / 5 rating`] : []),
    ],
    // pizzas first, drinks and sides don't say much about a pizza shop
    photos: [...items]
      .sort((a, b) => Number(b.category.includes("Pizza") || b.category === "Meat Lovers") - Number(a.category.includes("Pizza") || a.category === "Meat Lovers"))
      .map((item) => item.images[0])
      .filter(Boolean),
  });
}
