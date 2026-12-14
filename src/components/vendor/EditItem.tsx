"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import ItemForm, { type ItemInput } from "./ItemForm";

export default function EditItem({ id }: { id: string }) {
  const router = useRouter();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ item: MenuItem }>(`/api/vendor/items/${id}`, { auth: true })
      .then((d) => setItem(d.item))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  async function save(data: ItemInput) {
    try {
      await api(`/api/vendor/items/${id}`, { method: "PATCH", body: data, auth: true });
      toast.success("Item updated");
      router.push("/dashboard/vendor/items");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) {
    return (
      <EmptyState title="Can't open this item" text={error}>
        <Button asChild className="rounded-full"><Link href="/dashboard/vendor/items">Back to my items</Link></Button>
      </EmptyState>
    );
  }

  return (
    <>
      <PageHeader title="Update Menu Item" text={item ? item.itemName : "Loading item..."} />
      {item ? <ItemForm initial={item} submitLabel="Save changes" onSubmit={save} /> : <Skeleton className="h-96 rounded-2xl" />}
    </>
  );
}
