import type { MetadataRoute } from "next";
import { getShops } from "@/lib/preview";
import { SITE_URL } from "@/lib/site";

// the shop list is cached for 5 minutes (see lib/preview), so new shops show up on their own.
// item pages are left out on purpose, they need a login and would only send search engines to /signin
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const shops = await getShops();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/menu`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/vendors`, changeFrequency: "weekly", priority: 0.8 },
    ...shops.map((shop) => ({ url: `${SITE_URL}/vendors/${shop._id}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/signup`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
