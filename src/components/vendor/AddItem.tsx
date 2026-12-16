"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDashboardMe } from "@/components/dashboard/MeContext";
import PageHeader from "@/components/dashboard/PageHeader";
import { api, ApiError, errorMessage } from "@/lib/api";
import ItemForm, { type ItemInput } from "./ItemForm";

export default function AddItem() {
  const router = useRouter();
  const { me } = useDashboardMe();

  async function create(data: ItemInput) {
    try {
      await api("/api/vendor/items", { method: "POST", body: data, auth: true });
      toast.success("Item added! It's pending until an admin approves it.");
      router.push("/dashboard/vendor/items");
    } catch (e) {
      if (e instanceof ApiError && e.code === "LIMIT") {
        toast.error(e.message, {
          action: { label: "Upgrade", onClick: () => router.push("/dashboard/vendor/subscription") },
        });
        return;
      }
      toast.error(errorMessage(e));
    }
  }

  return (
    <>
      <PageHeader title="Add Menu Item" text="New items stay pending until an admin approves them." />
      {me.subscriptionPlan !== "premium" && (
        <p className="mb-5 text-sm text-muted-foreground">
          Free plan lets you keep 3 active items. Need more? <Link href="/dashboard/vendor/subscription" className="font-medium text-primary hover:underline">Go Premium</Link>.
        </p>
      )}
      <ItemForm submitLabel="Add item" onSubmit={create} />
    </>
  );
}
