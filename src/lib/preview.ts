import { API_URL } from "./api";
import type { MenuItem } from "./types";

// server side lookups for page titles, link previews and the sitemap.
// everything here is already public on the api

export interface ShopPreview {
  _id: string;
  name: string;
  image: string | null;
  itemCount: number;
  locations: string[];
  ratingAvg: number;
  ratingCount: number;
}

const isId = (id: string) => /^[a-f0-9]{24}$/i.test(id);

// null when the api is down or the thing is gone, a preview is never worth breaking a page for
async function read<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getItemPreview(id: string) {
  if (!isId(id)) return null;
  return (await read<{ item: MenuItem }>(`/api/menu/${id}`))?.item ?? null;
}

export async function getMenuPreviews() {
  return (await read<{ items: MenuItem[] }>("/api/menu?limit=50"))?.items ?? [];
}

export async function getShopPreview(id: string) {
  if (!isId(id)) return null;
  return read<{ vendor: ShopPreview; items: MenuItem[] }>(`/api/vendors/${id}`);
}

export async function getShops() {
  return (await read<{ vendors: ShopPreview[] }>("/api/vendors"))?.vendors ?? [];
}

export const shopName = (item: MenuItem) => item.vendor?.businessName || item.vendor?.name || "a local shop";

// "Soho, London" -> "Soho", a list of full ones is hard to read with all the commas
export const areas = (shop: ShopPreview) => [...new Set(shop.locations.map((l) => l.split(",")[0]))].join(", ");

// cut at a word so the preview doesn't end in the middle of one
export function shorten(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}...`;
}
