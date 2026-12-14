"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { loadFavoriteIds, toggleFavorite, useFavoriteIds } from "@/lib/favorites";
import { cn } from "@/lib/utils";

export default function FavoriteButton({ itemId, className }: { itemId: string; className?: string }) {
  const { data: session, isPending } = useSession();
  const ids = useFavoriteIds();
  const [busy, setBusy] = useState(false);

  const user = session?.user;
  const isCustomer = !!user && (user.role ?? "customer") === "customer";
  const userId = isCustomer ? user.id : null;

  useEffect(() => {
    if (userId) loadFavoriteIds(userId);
  }, [userId]);

  // vendors and admins don't get a wishlist, and wait for the session first
  if (isPending || (user && !isCustomer)) return null;

  const saved = !!ids?.has(itemId);

  async function onClick(e: React.MouseEvent) {
    // the card itself may be a link, don't open it
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Sign in to save favorites");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await toggleFavorite(itemId, !saved);
      toast.success(saved ? "Removed from favorites" : "Saved to favorites");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={saved ? "Remove from favorites" : "Save to favorites"}
      aria-pressed={saved}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition hover:scale-110 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Heart className={cn("size-4 transition-colors", saved && "fill-red-500 text-red-500")} />
    </button>
  );
}
