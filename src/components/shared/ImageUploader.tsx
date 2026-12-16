"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// imgbb gives big photos a smaller copy, `full` asks for the original size
export async function uploadImage(file: File, full = false): Promise<string> {
  const body = new FormData();
  body.append("image", file);
  const res = await fetch(`/api/upload${full ? "?full=1" : ""}`, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data.url as string;
}

interface Props {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  label?: string;
  round?: boolean;
}

export default function ImageUploader({ value, onChange, max = 4, label = "Upload image", round }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = max - value.length;
    const picked = Array.from(files).slice(0, room);
    if (files.length > room) toast.info(`Only ${max} image${max > 1 ? "s" : ""} allowed`);

    setBusy(true);
    const urls: string[] = [];
    for (const f of picked) {
      try {
        urls.push(await uploadImage(f));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Upload failed");
      }
    }
    setBusy(false);
    if (urls.length) {
      onChange([...value, ...urls]);
      toast.success(urls.length > 1 ? `${urls.length} images uploaded` : "Image uploaded");
    }
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-wrap gap-3">
      {value.map((url) => (
        <div key={url} className={cn("relative size-24 overflow-hidden border bg-muted", round ? "rounded-full" : "rounded-xl")}>
          <Image src={url} alt="Uploaded" fill sizes="96px" className="object-cover" />
          <button
            type="button"
            onClick={() => onChange(value.filter((u) => u !== url))}
            className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/70 text-white"
            aria-label="Remove image"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className={cn(
            "flex size-24 flex-col items-center justify-center gap-1 border-2 border-dashed text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-60",
            round ? "rounded-full" : "rounded-xl",
          )}
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {busy ? "Uploading" : label}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple={max > 1} hidden onChange={(e) => handleFiles(e.target.files)} />
    </div>
  );
}
