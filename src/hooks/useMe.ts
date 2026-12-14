"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Me } from "@/lib/types";

// the real user record from the api (role, plan, blocked), not just the session
export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await api<{ user: Me }>("/api/users/me", { auth: true });
      setMe(d.user);
      setError(null);
      return d.user;
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError("Something went wrong", 500));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api<{ user: Me }>("/api/users/me", { auth: true })
      .then((d) => setMe(d.user))
      .catch((e) => setError(e instanceof ApiError ? e : new ApiError("Something went wrong", 500)))
      .finally(() => setLoading(false));
  }, []);

  return { me, loading, error, reload: load, setMe };
}
