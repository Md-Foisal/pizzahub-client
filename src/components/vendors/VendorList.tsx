"use client";

import { Search, Store } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import VendorCard, { type Shop, VendorCardSkeleton } from "./VendorCard";

export default function VendorList() {
  const [shops, setShops] = useState<Shop[] | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    api<{ vendors: Shop[] }>("/api/vendors")
      .then((d) => alive && setShops(d.vendors))
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
  }, [tries]);

  // the list is small, so name / area search runs right here
  const shown = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!shops || !q) return shops ?? [];
    return shops.filter((s) => s.name.toLowerCase().includes(q) || s.locations.some((l) => l.toLowerCase().includes(q)));
  }, [shops, text]);

  const loading = !shops && !error;

  return (
    <div className="container-x py-10 md:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Restaurants</p>
        <h1 className="section-title mt-2">The kitchens behind the pies</h1>
        <p className="section-sub">Every local shop on PizzaHub. Open one to see its full menu.</p>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by shop name or area..."
            className="h-12 rounded-full pl-12 text-base"
            aria-label="Search restaurants"
          />
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {loading ? "Finding restaurants..." : shops ? `${shown.length} restaurant${shown.length === 1 ? "" : "s"}` : ""}
      </p>

      {error ? (
        <div className="mt-4">
          <EmptyState title="Couldn't load restaurants" text={error} icon={Store}>
            <Button
              className="rounded-full"
              onClick={() => {
                setError("");
                setTries((t) => t + 1);
              }}
            >
              Try again
            </Button>
          </EmptyState>
        </div>
      ) : loading ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <VendorCardSkeleton key={i} />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Store}
            title={text ? "No shop matches that" : "No restaurants yet"}
            text={text ? "Try another name or area." : "Shops show up here once their first item is approved."}
          >
            {text && (
              <Button variant="outline" className="rounded-full" onClick={() => setText("")}>
                Clear search
              </Button>
            )}
          </EmptyState>
        </div>
      ) : (
        <div className="mt-4 grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((s) => (
            <VendorCard key={s._id} shop={s} />
          ))}
        </div>
      )}
    </div>
  );
}
