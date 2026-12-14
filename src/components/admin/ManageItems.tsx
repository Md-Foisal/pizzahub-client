"use client";

import { Check, EyeOff, Search, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ItemPreview from "@/components/admin/ItemPreview";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { money, shortDate } from "@/lib/format";
import { CATEGORIES, type ItemStatus, type MenuItem } from "@/lib/types";

export default function ManageItems() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      if (search.trim()) q.set("search", search.trim());
      if (status !== "all") q.set("status", status);
      if (category !== "all") q.set("category", category);
      api<{ items: MenuItem[] }>(`/api/admin/items?${q}`, { auth: true })
        .then((d) => setItems(d.items))
        .catch((e) => {
          toast.error(errorMessage(e));
          setItems([]);
        });
    }, 300);
    return () => clearTimeout(t);
  }, [search, status, category]);

  async function changeStatus(item: MenuItem, next: ItemStatus) {
    try {
      const d = await api<{ item: MenuItem }>(`/api/admin/items/${item._id}/status`, { method: "PATCH", body: { status: next }, auth: true });
      setItems((list) => list?.map((i) => (i._id === item._id ? { ...i, status: d.item.status } : i)) || null);
      toast.success(`"${item.itemName}" is now ${next}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function remove(item: MenuItem) {
    try {
      await api(`/api/admin/items/${item._id}`, { method: "DELETE", auth: true });
      setItems((list) => list?.filter((i) => i._id !== item._id) || null);
      toast.success("Item deleted");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="Manage Menu Items" text="Review new items before customers can see them. Only approved items show on the public menu." />
      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_180px_240px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items" className="h-10 pl-9" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full" aria-label="Filter by status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="h-10 w-full" aria-label="Filter by category"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items === null ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Loading items...</TableCell></TableRow>
            ) : items.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Nothing here right now</TableCell></TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.images[0] && <Image src={item.images[0]} alt={item.itemName} fill sizes="48px" className="object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-52 truncate font-medium">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">{item.category} · {shortDate(item.createdAt)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{item.vendor?.businessName || item.vendor?.name || "-"}</TableCell>
                  <TableCell>{money(item.price)}</TableCell>
                  <TableCell><StatusBadge status={item.status} /></TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1">
                      <ItemPreview item={item} />
                      {item.status !== "approved" && (
                        <Button size="sm" variant="ghost" className="text-green-700 dark:text-green-400" onClick={() => changeStatus(item, "approved")}><Check className="size-4" /> Approve</Button>
                      )}
                      {item.status !== "rejected" && (
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => changeStatus(item, "rejected")}><X className="size-4" /> Reject</Button>
                      )}
                      {item.status === "approved" && (
                        <Button size="sm" variant="ghost" onClick={() => changeStatus(item, "inactive")}><EyeOff className="size-4" /> Unpublish</Button>
                      )}
                      <ConfirmDialog danger title="Delete this item?" text={`"${item.itemName}" will be removed for everyone.`} confirmLabel="Delete" onConfirm={() => remove(item)} trigger={<Button size="icon" variant="ghost" className="text-destructive" aria-label="Delete"><Trash2 className="size-4" /></Button>} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
