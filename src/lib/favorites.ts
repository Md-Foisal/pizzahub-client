import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import type { MenuItem } from "@/lib/types";

// tiny shared store for saved item ids, so a page full of cards
// only asks the server once
let ids: Set<string> | null = null;
let owner: string | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// fetch once per signed in user, later calls reuse the same request
export function loadFavoriteIds(userId: string) {
  if (owner !== userId) {
    owner = userId;
    ids = null;
    loading = null;
  }
  if (ids || loading) return;
  loading = api<{ ids: string[] }>("/api/favorites", { auth: true })
    .then((d) => {
      if (owner === userId) ids = new Set(d.ids);
    })
    .catch(() => {
      // leave it empty, the next mount will try again
      if (owner === userId) loading = null;
    })
    .finally(emit);
}

// full list for the favorites page, also refreshes the ids
export async function fetchFavorites(userId: string) {
  const d = await api<{ items: MenuItem[]; ids: string[] }>("/api/favorites", { auth: true });
  owner = userId;
  ids = new Set(d.ids);
  loading = Promise.resolve();
  emit();
  return d.items;
}

function setSaved(itemId: string, saved: boolean) {
  const next = new Set(ids ?? []);
  if (saved) next.add(itemId);
  else next.delete(itemId);
  ids = next;
  emit();
}

// optimistic: flip it right away, put it back if the server says no
export async function toggleFavorite(itemId: string, saved: boolean) {
  setSaved(itemId, saved);
  try {
    await api(`/api/favorites/${itemId}`, { method: saved ? "POST" : "DELETE", auth: true });
  } catch (err) {
    setSaved(itemId, !saved);
    throw err;
  }
}

// null until loaded (and always null on the server, so hydration matches)
export function useFavoriteIds() {
  return useSyncExternalStore(
    subscribe,
    () => ids,
    () => null,
  );
}
