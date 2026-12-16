import type { MenuItem } from "./types";

// remembers the card that was just clicked, so the item page can start from its photo
export interface Takeoff {
  item: MenuItem;
  // the exact file the card is showing, it is already loaded
  src: string;
  rect: { left: number; top: number; width: number };
  at: number;
  // set when the photo starts to grow, so the loading screen can hand over mid-way
  startedAt?: number;
}

let last: Takeoff | null = null;

export function rememberCard(item: MenuItem, img: HTMLImageElement | null | undefined) {
  last = null;
  const frame = img?.parentElement;
  if (!img?.complete || !img.currentSrc || !frame) return;
  const { left, top, width } = frame.getBoundingClientRect();
  last = { item, src: img.currentSrc, rect: { left, top, width }, at: performance.now() };
}

// only right after the click, later visits start normally
export function cardFor(id: string) {
  return last && last.item._id === id && performance.now() - last.at < 4000 ? last : null;
}
