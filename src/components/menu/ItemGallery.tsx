"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function ItemGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted">
        {list[active] && <Image src={list[active]} alt={name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
      </div>
      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {list.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              className={cn("relative aspect-square overflow-hidden rounded-xl border-2", i === active ? "border-primary" : "border-transparent opacity-75 hover:opacity-100")}
              aria-label={`Show image ${i + 1}`}
            >
              <Image src={src} alt={`${name} ${i + 1}`} fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
