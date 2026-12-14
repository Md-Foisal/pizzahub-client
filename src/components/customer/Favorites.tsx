"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { fetchFavorites, useFavoriteIds } from "@/lib/favorites";
import type { MenuItem } from "@/lib/types";

export default function Favorites() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const ids = useFavoriteIds();

  useEffect(() => {
    if (!userId) return;
    fetchFavorites(userId)
      .then(setItems)
      .catch((e) => {
        toast.error(errorMessage(e));
        setItems([]);
      });
  }, [userId]);

  // un-hearting a card here drops it from the list right away
  const shown = items && ids ? items.filter((x) => ids.has(x._id)) : items;

  return (
    <>
      <PageHeader title="Favorites" text="Pizzas you saved for later. Tap the heart to remove one." />
      {shown === null ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <MenuCardSkeleton key={i} />)}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState icon={Heart} title="No favorites yet" text="Tap the heart on any pizza to save it here.">
          <Button asChild className="rounded-full"><Link href="/menu">Browse menu</Link></Button>
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((item) => <MenuCard key={item._id} item={item} />)}
        </div>
      )}
    </>
  );
}
