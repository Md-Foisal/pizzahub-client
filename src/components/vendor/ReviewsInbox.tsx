"use client";

import { MessageSquare, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import { Stars } from "@/components/menu/Reviews";
import EmptyState from "@/components/shared/EmptyState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { initials, shortDate } from "@/lib/format";

interface Reply {
  text: string;
  createdAt: string;
}

interface VendorReview {
  _id: string;
  itemId: string;
  itemName: string;
  image?: string | null;
  name: string;
  customerImage?: string | null;
  rating: number;
  comment: string;
  reply: Reply | null;
  createdAt: string;
}

function ReplyBox({ review, onSaved }: { review: VendorReview; onSaved: (reply: Reply | null) => void }) {
  const [editing, setEditing] = useState(!review.reply);
  const [text, setText] = useState(review.reply?.text ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const url = `/api/reviews/${review.itemId}/${review._id}/reply`;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (value.length < 2) return setError("Reply needs at least 2 characters");
    if (value.length > 400) return setError("Reply can be 400 characters max");
    setError("");
    setSaving(true);
    try {
      const { reply } = await api<{ reply: Reply }>(url, { method: "PATCH", auth: true, body: { reply: value } });
      onSaved(reply);
      setEditing(false);
      toast.success(review.reply ? "Reply updated" : "Reply posted");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    try {
      await api(url, { method: "DELETE", auth: true });
      onSaved(null);
      setText("");
      setEditing(true);
      toast.success("Reply removed");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (review.reply && !editing) {
    return (
      <div className="mt-3 rounded-xl border-l-4 border-primary bg-secondary/50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-primary">Your reply · {shortDate(review.reply.createdAt)}</p>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
              <Pencil className="size-3.5" /> Edit
            </Button>
            <ConfirmDialog
              title="Remove this reply?"
              text="Customers won't see your answer on the item page anymore."
              confirmLabel="Remove"
              danger
              onConfirm={remove}
              trigger={
                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-3.5" /> Remove
                </Button>
              }
            />
          </div>
        </div>
        <p className="mt-1 whitespace-pre-line break-words text-sm">{review.reply.text}</p>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="mt-3 space-y-2" noValidate>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={400}
        rows={2}
        placeholder="Write a public reply to this customer"
        aria-label={`Reply to ${review.name}`}
        aria-invalid={!!error}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-destructive">{error}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{text.trim().length}/400</span>
          {review.reply && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setText(review.reply?.text ?? "");
                setError("");
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" size="sm" className="rounded-full" disabled={saving}>
            {saving ? "Saving..." : review.reply ? "Save reply" : "Reply"}
          </Button>
        </div>
      </div>
    </form>
  );
}

const FILTERS = ["all", "unanswered", "answered"];

export default function ReviewsInbox() {
  const [reviews, setReviews] = useState<VendorReview[] | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api<{ reviews: VendorReview[] }>("/api/vendor/reviews", { auth: true })
      .then((d) => setReviews(d.reviews))
      .catch((e) => {
        toast.error(errorMessage(e));
        setReviews([]);
      });
  }, []);

  function setReply(id: string, reply: Reply | null) {
    setReviews((list) => list?.map((r) => (r._id === id ? { ...r, reply } : r)) ?? null);
  }

  const shown =
    reviews?.filter((r) => filter === "all" || (filter === "answered" ? !!r.reply : !r.reply)) ?? [];

  return (
    <>
      <PageHeader title="Reviews" text="What customers say about your pizzas. Replies show up publicly under the review." />

      <Tabs value={filter} onValueChange={setFilter} className="mb-5">
        <TabsList>
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="capitalize">
              {f}
              {reviews && f !== "all" && (
                <span className="ml-1 text-xs text-muted-foreground">
                  ({reviews.filter((r) => (f === "answered" ? !!r.reply : !r.reply)).length})
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {reviews === null ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={reviews.length ? "Nothing here" : "No reviews yet"}
          text={reviews.length ? "No reviews match this filter." : "When customers review your items they'll show up here."}
        />
      ) : (
        <ul className="space-y-4">
          {shown.map((r) => (
            <li key={r._id} className="rounded-2xl border bg-card p-5">
              <Link href={`/menu/${r.itemId}`} className="flex items-center gap-3 text-sm font-medium hover:text-primary">
                <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  {r.image && <Image src={r.image} alt={r.itemName} fill sizes="36px" className="object-cover" />}
                </span>
                {r.itemName}
              </Link>
              <div className="mt-4 flex gap-3">
                <Avatar className="size-10">
                  <AvatarImage src={r.customerImage || undefined} alt={r.name} />
                  <AvatarFallback>{initials(r.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{r.name}</p>
                    <span className="text-xs text-muted-foreground">{shortDate(r.createdAt)}</span>
                  </div>
                  <Stars value={r.rating} className="mt-1" />
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{r.comment}</p>
                  <ReplyBox review={r} onSaved={(reply) => setReply(r._id, reply)} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
