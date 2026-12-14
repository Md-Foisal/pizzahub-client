"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api";
import { CATEGORIES, type MenuItem, type Paged } from "@/lib/types";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export default function MenuBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const search = params.get("search") || "";
  const category = params.get("category") || "all";
  const location = params.get("location") || "all";
  const sort = params.get("sort") || "newest";
  const page = Number(params.get("page") || 1);

  const [text, setText] = useState(search);
  // results are stored with the query they belong to, so loading is just "not this query yet"
  const [result, setResult] = useState<{ query: string; data?: Paged<MenuItem>; error?: string } | null>(null);
  const [locations, setLocations] = useState<string[]>([]);

  // write filters into the url so a reload keeps them
  function update(next: Record<string, string | null>) {
    const q = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all" || (k === "sort" && v === "newest")) q.delete(k);
      else q.set(k, v);
    }
    if (!("page" in next)) q.delete("page");
    router.replace(`${pathname}${q.size ? `?${q}` : ""}`, { scroll: false });
  }

  // small debounce so we don't hit the api on every key
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() !== search) update({ search: text.trim() || null });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    api<{ locations: string[] }>("/api/menu/locations")
      .then((d) => setLocations(d.locations))
      .catch(() => setLocations([]));
  }, []);

  const query = useMemo(() => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (category !== "all") q.set("category", category);
    if (location !== "all") q.set("location", location);
    q.set("sort", sort);
    q.set("page", String(page));
    q.set("limit", "12");
    return q.toString();
  }, [search, category, location, sort, page]);

  useEffect(() => {
    let alive = true;
    api<Paged<MenuItem>>(`/api/menu?${query}`)
      .then((d) => alive && setResult({ query, data: d }))
      .catch((e) => alive && setResult({ query, error: errorMessage(e) }));
    return () => {
      alive = false;
    };
  }, [query]);

  const loading = result?.query !== query;
  const data = loading ? null : result?.data || null;
  const error = loading ? "" : result?.error || "";

  const hasFilters = search || category !== "all" || location !== "all" || sort !== "newest";

  return (
    <div className="container-x py-10 md:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Browse menu</p>
        <h1 className="section-title mt-2">Every pie in town, one page</h1>
        <p className="section-sub">Search what you feel like, then narrow it down by category or area.</p>
      </div>

      <div className="mt-8 rounded-2xl border bg-card p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search pizza, toppings or sides..."
            className="h-12 rounded-full pl-12 text-base"
            aria-label="Search menu items"
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Select value={location} onValueChange={(v) => update({ location: v })}>
            <SelectTrigger className="w-full rounded-full" aria-label="Filter by location">
              <SelectValue placeholder="All locations" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((l) => (
                <SelectItem key={l} value={l}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => update({ sort: v })}>
            <SelectTrigger className="w-full rounded-full" aria-label="Sort items">
              <SlidersHorizontal className="size-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            className="rounded-full"
            disabled={!hasFilters}
            onClick={() => {
              setText("");
              router.replace(pathname, { scroll: false });
            }}
          >
            <X className="size-4" /> Clear filters
          </Button>
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {["all", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => update({ category: c })}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              category === c ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
            )}
          >
            {c === "all" ? "All" : c}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {loading ? "Looking for pies..." : data ? `${data.total} item${data.total === 1 ? "" : "s"} found` : ""}
      </p>

      {error && !loading ? (
        <div className="mt-6">
          <EmptyState title="Couldn't load the menu" text={error}>
            <Button onClick={() => router.refresh()} className="rounded-full">Try again</Button>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading && Array.from({ length: 8 }).map((_, i) => <MenuCardSkeleton key={i} />)}
          {!loading && data?.items.map((item) => <MenuCard key={item._id} item={item} />)}
        </div>
      )}

      {!loading && !error && data?.items.length === 0 && (
        <div className="mt-2">
          <EmptyState title="No pies match that" text="Try a different word or clear the filters to see everything.">
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => {
                setText("");
                router.replace(pathname);
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        </div>
      )}

      {!loading && data && data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button variant="outline" size="icon" className="rounded-full" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label="Previous page">
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-sm">
            Page {data.page} of {data.pages}
          </span>
          <Button variant="outline" size="icon" className="rounded-full" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })} aria-label="Next page">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
