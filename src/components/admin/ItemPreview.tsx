"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { money, shortDate } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

// quick look at an item before approving it, works for pending ones too
export default function ItemPreview({ item }: { item: MenuItem }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" aria-label={`View ${item.itemName}`}>
          <Eye className="size-4" /> View
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">{item.itemName}</DialogTitle>
          <DialogDescription>
            {item.category} · {item.location} · added {shortDate(item.createdAt)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          {item.images.map((src, i) => (
            <div key={src + i} className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-muted ${i === 0 ? "col-span-2" : ""}`}>
              <Image src={src} alt={`${item.itemName} photo ${i + 1}`} fill sizes="(max-width: 640px) 100vw, 480px" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">{money(item.price)}</span>
          <StatusBadge status={item.status} />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        <div className="rounded-xl border p-3 text-sm">
          <p className="font-medium">{item.vendor?.businessName || item.vendor?.name || "Unknown vendor"}</p>
          {item.vendor?.email && <p className="text-muted-foreground">{item.vendor.email}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
