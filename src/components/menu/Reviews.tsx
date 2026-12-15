"use client";

import { MessageSquare, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { initials, shortDate } from "@/lib/format";
import type { Review } from "@/lib/types";
import { cn } from "@/lib/utils";

// the shop can answer a review once
type ReviewWithReply = Review & { reply?: { text: string; createdAt: string } | null };

interface ReviewList {
  reviews: ReviewWithReply[];
  ratingAvg: number;
  ratingCount: number;
  shop?: string;
}

interface Eligibility {
  canReview: boolean;
  alreadyReviewed?: boolean;
  reason?: string;
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("size-4", n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")}
        />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Star className={cn("size-7", n <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
        </button>
      ))}
    </div>
  );
}

export default function Reviews({
  itemId,
  onRatingChange,
}: {
  itemId: string;
  onRatingChange?: (avg: number, count: number) => void;
}) {
  const { data: session } = useSession();
  const user = session?.user as { id: string; role?: string } | undefined;

  const [data, setData] = useState<ReviewList | null>(null);
  const [loadError, setLoadError] = useState("");
  const [elig, setElig] = useState<Eligibility | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    return api<ReviewList>(`/api/reviews/${itemId}`)
      .then(setData)
      .catch((e) => setLoadError(errorMessage(e)));
  }, [itemId]);

  useEffect(() => {
    load();
  }, [load]);

  // only customers can review, no need to ask the server for others
  useEffect(() => {
    if (user?.role !== "customer") return;
    api<Eligibility>(`/api/reviews/${itemId}/eligibility`, { auth: true })
      .then(setElig)
      .catch(() => setElig({ canReview: false }));
  }, [itemId, user?.role]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = comment.trim();
    if (rating < 1) return setFormError("Pick a rating from 1 to 5 stars");
    if (text.length < 3) return setFormError("Comment needs at least 3 characters");
    if (text.length > 500) return setFormError("Comment can be 500 characters max");
    setFormError("");
    setSaving(true);
    try {
      const res = await api<{ ratingAvg: number; ratingCount: number }>(`/api/reviews/${itemId}`, {
        method: "POST",
        auth: true,
        body: { rating, comment: text },
      });
      toast.success("Thanks, your review is up");
      setRating(0);
      setComment("");
      setElig({ canReview: false, alreadyReviewed: true });
      onRatingChange?.(res.ratingAvg, res.ratingCount);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-14 border-t pt-10" id="reviews">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight">Reviews</h2>
          {data && data.ratingCount > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <Stars value={data.ratingAvg} />
              <span className="font-semibold">{data.ratingAvg.toFixed(1)}</span>
              <span className="text-muted-foreground">
                · {data.ratingCount} review{data.ratingCount === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>
      </div>

      {user?.role === "customer" && elig?.canReview && (
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border bg-card p-5" noValidate>
          <p className="font-semibold">Rate this pizza</p>
          <StarPicker value={rating} onChange={setRating} />
          <div className="space-y-2">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="How was the taste, size and delivery?"
              aria-invalid={!!formError}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="text-destructive">{formError}</span>
              <span>{comment.trim().length}/500</span>
            </div>
          </div>
          <Button type="submit" className="rounded-full" disabled={saving}>
            {saving ? "Posting..." : "Submit review"}
          </Button>
        </form>
      )}

      {user?.role === "customer" && elig && !elig.canReview && !elig.alreadyReviewed && (
        <p className="mt-4 rounded-xl bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">
          Order this pizza and you can review it once the shop accepts.
        </p>
      )}

      <div className="mt-6">
        {!data && !loadError && (
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3 rounded-2xl border p-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {loadError && <p className="text-sm text-destructive">{loadError}</p>}

        {data && data.reviews.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/50 px-6 py-10 text-center">
            <MessageSquare className="size-7 text-primary" />
            <p className="mt-3 font-semibold">No reviews yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Be the first to share how this one tasted.</p>
          </div>
        )}

        {data && data.reviews.length > 0 && (
          <ul className="space-y-4">
            {data.reviews.map((r) => (
              <li key={r._id} className="flex gap-3 rounded-2xl border bg-card p-4">
                <Avatar className="size-10">
                  <AvatarImage src={r.image || undefined} alt={r.name} />
                  <AvatarFallback>{initials(r.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{r.name}</p>
                    <span className="text-xs text-muted-foreground">{shortDate(r.createdAt)}</span>
                  </div>
                  <Stars value={r.rating} className="mt-1" />
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">
                    {r.comment}
                  </p>
                  {r.reply && (
                    <div className="mt-3 ml-2 rounded-xl border-l-4 border-primary bg-secondary/50 px-3 py-2 sm:ml-4">
                      <p className="text-xs font-semibold text-primary">
                        Reply from {data.shop || "the shop"}
                        <span className="font-normal text-muted-foreground"> · {shortDate(r.reply.createdAt)}</span>
                      </p>
                      <p className="mt-1 whitespace-pre-line break-words text-sm">{r.reply.text}</p>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
