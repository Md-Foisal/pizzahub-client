"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

export interface Sendoff {
  image?: string;
  shop?: string;
  // sides and drinks go in a tray instead of on a crust
  pizza: boolean;
}

const EVENT = "ph-order-sent";
const load = () => import("./OrderSendoff");
const OrderSendoff = dynamic(load, { ssr: false });

// the checkout step calls this early so the scene is ready when the order goes through
export const preloadSendoff = () => void load().catch(() => {});

export function playSendoff(detail: Sendoff) {
  window.dispatchEvent(new CustomEvent<Sendoff>(EVENT, { detail }));
}

// lives in the root layout, so the box keeps moving while the orders page opens underneath
export default function SendoffHost() {
  const [scene, setScene] = useState<(Sendoff & { n: number }) | null>(null);

  useEffect(() => {
    const onSent = (e: Event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setScene({ ...(e as CustomEvent<Sendoff>).detail, n: Date.now() });
    };
    window.addEventListener(EVENT, onSent);
    return () => window.removeEventListener(EVENT, onSent);
  }, []);

  // a tap or a key ends it early, nobody has to sit through it
  useEffect(() => {
    if (!scene) return;
    const stop = () => setScene(null);
    const t = setTimeout(stop, 3500);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [scene]);

  return scene && <OrderSendoff key={scene.n} image={scene.image} shop={scene.shop} pizza={scene.pizza} />;
}
