"use client";

import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError, errorMessage } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

// the flag runs out by itself at the end of the day
const isSoldOut = (item: MenuItem) => !!item.soldOutUntil && new Date(item.soldOutUntil).getTime() > Date.now();

export default function MyItems() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [view, setView] = useState<MenuItem | null>(null);

  useEffect(() => {
    api<{ items: MenuItem[] }>("/api/vendor/items", { auth: true })
      .then((d) => setItems(d.items))
      .catch((e) => {
        toast.error(errorMessage(e));
        setItems([]);
      });
  }, []);

  async function toggle(item: MenuItem, available: boolean) {
    try {
      const d = await api<{ item: MenuItem }>(`/api/vendor/items/${item._id}/availability`, { method: "PATCH", body: { available }, auth: true });
      setItems((list) => list?.map((i) => (i._id === item._id ? d.item : i)) || null);
      toast.success(available ? "Item is available again" : "Item hidden from customers");
    } catch (e) {
      toast.error(e instanceof ApiError && e.code === "LIMIT" ? "Free plan allows 3 active items, upgrade to add more" : errorMessage(e));
    }
  }

  async function setSoldOut(item: MenuItem, soldOut: boolean) {
    try {
      const d = await api<{ item: MenuItem }>(`/api/vendor/stock/${item._id}`, { method: "PATCH", body: { soldOut }, auth: true });
      setItems((list) => list?.map((i) => (i._id === item._id ? { ...i, soldOutUntil: d.item.soldOutUntil ?? null } : i)) || null);
      toast.success(soldOut ? "Marked sold out for today" : "Item is back in stock");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function remove(item: MenuItem) {
    try {
      await api(`/api/vendor/items/${item._id}`, { method: "DELETE", auth: true });
      setItems((list) => list?.filter((i) => i._id !== item._id) || null);
      toast.success("Item deleted");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="My Menu Items" text="Everything you've added, with its approval status.">
        <Button asChild className="rounded-full">
          <Link href="/dashboard/vendor/items/new"><PlusCircle className="size-4" /> Add Menu Item</Link>
        </Button>
      </PageHeader>

      {items === null ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : items.length === 0 ? (
        <EmptyState title="No items yet" text="Add your first pizza and it'll show up here.">
          <Button asChild className="rounded-full"><Link href="/dashboard/vendor/items/new">Add Menu Item</Link></Button>
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Sold out today</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const canToggle = item.status === "approved" || item.status === "pending" || item.status === "inactive";
                return (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {item.images[0] && <Image src={item.images[0]} alt={item.itemName} fill sizes="48px" className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-56 truncate font-medium">{item.itemName}</p>
                          <p className="text-xs text-muted-foreground">{item.category}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{money(item.price)}</TableCell>
                    <TableCell><StatusBadge status={item.status} /></TableCell>
                    <TableCell>
                      <Switch
                        checked={item.status !== "inactive"}
                        disabled={!canToggle}
                        onCheckedChange={(v) => toggle(item, v)}
                        aria-label="Toggle availability"
                      />
                    </TableCell>
                    <TableCell>
                      {item.status === "approved" ? (
                        <Switch
                          checked={isSoldOut(item)}
                          onCheckedChange={(v) => setSoldOut(item, v)}
                          aria-label="Toggle sold out today"
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setView(item)} aria-label="View details"><Eye className="size-4" /></Button>
                        <Button variant="ghost" size="icon" asChild aria-label="Edit item">
                          <Link href={`/dashboard/vendor/items/${item._id}/edit`}><Pencil className="size-4" /></Link>
                        </Button>
                        <ConfirmDialog
                          danger
                          title="Delete this item?"
                          text={`"${item.itemName}" will be removed for good.`}
                          confirmLabel="Delete"
                          onConfirm={() => remove(item)}
                          trigger={<Button variant="ghost" size="icon" className="text-destructive" aria-label="Delete item"><Trash2 className="size-4" /></Button>}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent className="sm:max-w-lg">
          {view && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-2xl">{view.itemName}</DialogTitle>
                <DialogDescription>{view.category} · {money(view.price)} · {view.location}</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-4 gap-2">
                {view.images.map((src) => (
                  <div key={src} className="relative aspect-square overflow-hidden rounded-lg">
                    <Image src={src} alt={view.itemName} fill sizes="100px" className="object-cover" />
                  </div>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{view.description}</p>
              <div className="flex items-center justify-between text-sm">
                <StatusBadge status={view.status} />
                <span className="text-muted-foreground">Added {shortDate(view.createdAt)}</span>
              </div>
              {view.status === "rejected" && <p className="text-sm text-destructive">An admin rejected this item, customers can&apos;t see it. Edit it or add a new one.</p>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
