"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ImageUploader from "@/components/shared/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, type MenuItem } from "@/lib/types";
import { itemSchema } from "@/lib/validation";

export type ItemInput = Pick<MenuItem, "itemName" | "category" | "description" | "price" | "location" | "images">;

interface Props {
  initial?: Partial<ItemInput>;
  submitLabel: string;
  onSubmit: (data: ItemInput) => Promise<void>;
}

export default function ItemForm({ initial, submitLabel, onSubmit }: Props) {
  const [form, setForm] = useState({
    itemName: initial?.itemName || "",
    category: initial?.category || "",
    description: initial?.description || "",
    price: initial?.price ? String(initial.price) : "",
    location: initial?.location || "",
  });
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = itemSchema.safeParse({ ...form, images });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) errs[String(i.path[0])] ||= i.message;
      setErrors(errs);
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await onSubmit(parsed.data as ItemInput);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-2xl border bg-card p-5 sm:p-7 lg:grid-cols-2" noValidate>
      <div className="space-y-2">
        <Label htmlFor="itemName">Item Name</Label>
        <Input id="itemName" value={form.itemName} onChange={set("itemName")} placeholder="e.g. Smoky BBQ Chicken" className="h-11" />
        {errors.itemName && <p className="text-sm text-destructive">{errors.itemName}</p>}
      </div>
      <div className="space-y-2">
        <Label>Category</Label>
        <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
          <SelectTrigger className="h-11 w-full" aria-label="Category">
            <SelectValue placeholder="Pick a category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">Price (USD)</Label>
        <Input id="price" type="number" min="0" step="0.01" value={form.price} onChange={set("price")} placeholder="14.50" className="h-11" />
        {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="location">Location (area / city)</Label>
        <Input id="location" value={form.location} onChange={set("location")} placeholder="Brooklyn, New York" className="h-11" />
        {errors.location && <p className="text-sm text-destructive">{errors.location}</p>}
      </div>
      <div className="space-y-2 lg:col-span-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={4} value={form.description} onChange={set("description")} placeholder="Crust, sauce, toppings, size... tell people why it's good" />
        {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
      </div>
      <div className="space-y-2 lg:col-span-2">
        <Label>Item Images <span className="text-muted-foreground">(at least 1, up to 4, uploaded to ImgBB)</span></Label>
        <ImageUploader value={images} onChange={setImages} max={4} />
        {errors.images && <p className="text-sm text-destructive">{errors.images}</p>}
      </div>
      <div className="lg:col-span-2">
        <Button type="submit" disabled={busy} className="h-11 rounded-full px-8">
          {busy && <Loader2 className="size-4 animate-spin" />} {submitLabel}
        </Button>
      </div>
    </form>
  );
}
