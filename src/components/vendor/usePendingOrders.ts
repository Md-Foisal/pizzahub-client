"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

// one shared poller for the pending order count. the sidebar can be mounted
// twice (desktop aside + mobile sheet), so the timer and toast live out here.
const POLL_MS = 30_000;

let count = 0;
let loaded = false;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

async function refresh() {
  try {
    const { pendingOrders } = await api<{ pendingOrders: number }>("/api/vendor/stats", { auth: true });
    if (loaded && pendingOrders > count) toast.success("New order received");
    if (!loaded || pendingOrders !== count) {
      count = pendingOrders;
      loaded = true;
      listeners.forEach((l) => l());
    }
  } catch {
    // a missed poll is fine, the next one tries again
  }
}

function onFocus() {
  refresh();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    refresh();
    timer = setInterval(refresh, POLL_MS);
    window.addEventListener("focus", onFocus);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (timer) clearInterval(timer);
      timer = null;
      window.removeEventListener("focus", onFocus);
      // start fresh next time so a remount doesn't toast old orders
      loaded = false;
      count = 0;
    }
  };
}

const noop = () => () => {};

// pending order count for vendors, always 0 for other roles and on the server
export function usePendingOrders(enabled: boolean) {
  return useSyncExternalStore(
    enabled ? subscribe : noop,
    () => (enabled ? count : 0),
    () => 0,
  );
}

// let pages bump the badge right away, e.g. after accepting an order
export function refreshPendingOrders() {
  if (listeners.size) refresh();
}
