"use client";

import { MapPin, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

// where + what, sends people to /menu with the same params the menu page reads
export default function HeroSearch({ locations }: { locations: string[] }) {
  const router = useRouter();
  const [where, setWhere] = useState("");
  const [what, setWhat] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (where) q.set("location", where);
    if (what.trim()) q.set("search", what.trim());
    router.push(`/menu${q.size ? `?${q}` : ""}`);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="mt-8 flex max-w-xl flex-col gap-1.5 rounded-[20px] border bg-card p-2 shadow-[0_20px_40px_-28px_rgb(124_45_18/0.35)] sm:flex-row sm:items-stretch"
    >
      <label className="min-w-0 flex-1 cursor-pointer rounded-[14px] px-3.5 py-1.5 transition-colors hover:bg-muted/60">
        <span className="block text-xs font-semibold">Where</span>
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-primary" />
          <select
            value={where}
            onChange={(e) => setWhere(e.target.value)}
            className="w-full min-w-0 cursor-pointer truncate bg-transparent py-0.5 text-[15px] text-foreground outline-none"
            aria-label="Delivery area"
          >
            <option value="">Any area</option>
            {locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </span>
      </label>
      <label className="min-w-0 flex-1 cursor-text border-t px-3.5 py-1.5 transition-colors hover:bg-muted/60 sm:border-t-0 sm:border-l">
        <span className="block text-xs font-semibold">What</span>
        <input
          value={what}
          onChange={(e) => setWhat(e.target.value)}
          placeholder="Margherita, pepperoni…"
          className="w-full min-w-0 bg-transparent py-0.5 text-[15px] outline-none placeholder:text-muted-foreground"
          aria-label="What are you craving"
        />
      </label>
      <Button type="submit" size="lg" className="h-12 rounded-[14px] px-5 text-[15px] sm:h-auto">
        <Search className="size-4" /> Search
      </Button>
    </form>
  );
}
