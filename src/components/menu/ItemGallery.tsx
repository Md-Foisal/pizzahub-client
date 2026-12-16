"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import ItemPhoto from "./ItemPhoto";

export default function ItemGallery({ id, images, name }: { id: string; images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [];

  return (
    <div>
      <ItemPhoto id={id}>
        {list[active] && <Image src={list[active]} alt={name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />}
      </ItemPhoto>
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
