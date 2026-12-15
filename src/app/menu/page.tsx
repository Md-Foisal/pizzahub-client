import type { Metadata } from "next";
import { Suspense } from "react";
import MenuBrowser from "@/components/menu/MenuBrowser";
import { MenuCardSkeleton } from "@/components/menu/MenuCard";

export const metadata: Metadata = {
  title: "Browse Menu",
  description: "Search pizzas, sides and drinks from local shops. Filter by category or area and sort by price.",
  // filters live in the url, they're all the same page for search engines
  alternates: { canonical: "/menu" },
};

function Fallback() {
  return (
    <div className="container-x grid gap-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <MenuCardSkeleton key={i} />
      ))}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<Fallback />}>
      <MenuBrowser />
    </Suspense>
  );
}
