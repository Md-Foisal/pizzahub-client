import { money } from "@/lib/format";
import { ogSize, previewImage } from "@/lib/og";
import { getItemPreview, shopName } from "@/lib/preview";

export const alt = "Pizza on PizzaHub";
export const size = ogSize;
export const contentType = "image/jpeg";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getItemPreview(id);
  if (!item) {
    return previewImage({ eyebrow: "Hot pizza from local shops", title: "Find your next pizza", text: "Browse menus from local shops and pick your day." });
  }
  return previewImage({
    eyebrow: `From ${shopName(item)}`,
    title: item.itemName,
    text: item.description,
    badges: [money(item.price), ...(item.ratingCount ? [`${item.ratingAvg} / 5 rating`] : [])],
    photos: item.images.slice(0, 1),
  });
}
