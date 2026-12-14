"use client";

import { createContext, useContext } from "react";
import type { Me } from "@/lib/types";

interface MeValue {
  me: Me;
  reload: () => Promise<Me | null>;
  setMe: (me: Me) => void;
}

export const MeContext = createContext<MeValue | null>(null);

export function useDashboardMe() {
  const ctx = useContext(MeContext);
  if (!ctx) throw new Error("useDashboardMe must be used inside the dashboard");
  return ctx;
}
