"use client";

import { ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// place a photo inside a fixed frame. x and y are how far the photo moved from the
// middle, in frame widths, so nothing changes when the window does
export interface Crop {
  zoom: number;
  x: number;
  y: number;
}

export const START: Crop = { zoom: 1, x: 0, y: 0 };

function size(img: HTMLImageElement, ratio: number, zoom: number) {
  const shape = img.naturalWidth / img.naturalHeight;
  const w = Math.max(1, shape / ratio) * zoom;
  return { w, h: w / shape };
}

// the photo always fills the whole frame
function keepInside(img: HTMLImageElement, ratio: number, c: Crop): Crop {
  const { w, h } = size(img, ratio, c.zoom);
  const mx = (w - 1) / 2;
  const my = (h - 1 / ratio) / 2;
  return { zoom: c.zoom, x: Math.min(mx, Math.max(-mx, c.x)), y: Math.min(my, Math.max(-my, c.y)) };
}

export async function loadPhoto(file: File): Promise<HTMLImageElement> {
  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(img.src);
    throw new Error("This photo can't be opened, try a JPG or PNG");
  }
  return img;
}

// cut out what's in the frame. this also makes big phone photos small enough to upload
export async function cutPhoto(img: HTMLImageElement, ratio: number, c: Crop, width: number): Promise<File> {
  const { w, h } = size(img, ratio, c.zoom);
  const scale = img.naturalWidth / w;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.round(width / ratio);
  const ctx = canvas.getContext("2d")!;
  // see-through pngs would turn black in a jpg
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, ((w - 1) / 2 - c.x) * scale, ((h - 1 / ratio) / 2 - c.y) * scale, scale, scale / ratio, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.88));
  if (!blob) throw new Error("Couldn't cut this photo, try another one");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

interface Props {
  img: HTMLImageElement;
  ratio: number;
  round?: boolean;
  crop: Crop;
  onChange: (c: Crop) => void;
  disabled?: boolean;
}

export default function CropFrame({ img, ratio, round, crop, onChange, disabled }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const from = useRef<{ px: number; py: number; crop: Crop } | null>(null);
  const [held, setHeld] = useState(false);
  const { w, h } = size(img, ratio, crop.zoom);
  const set = (c: Crop) => !disabled && onChange(keepInside(img, ratio, c));

  // react's wheel listener is passive, the page would scroll behind the dialog
  const latest = useRef({ crop, set });
  useEffect(() => {
    latest.current = { crop, set };
  });
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = latest.current;
      now.set({ ...now.crop, zoom: Math.min(3, Math.max(1, now.crop.zoom - e.deltaY * 0.002)) });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  function keys(e: React.KeyboardEvent) {
    const step = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
    if (!step) return;
    e.preventDefault();
    set({ ...crop, x: crop.x + step[0], y: crop.y + step[1] });
  }

  return (
    <div className="space-y-4">
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label="Photo position, move it with the arrow keys"
        onKeyDown={keys}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = { px: e.clientX, py: e.clientY, crop };
          setHeld(true);
        }}
        onPointerMove={(e) => {
          if (!from.current || !frame.current) return;
          const unit = frame.current.clientWidth;
          set({ ...from.current.crop, x: from.current.crop.x + (e.clientX - from.current.px) / unit, y: from.current.crop.y + (e.clientY - from.current.py) / unit });
        }}
        onPointerUp={() => {
          from.current = null;
          setHeld(false);
        }}
        onPointerCancel={() => {
          from.current = null;
          setHeld(false);
        }}
        className={cn(
          "relative mx-auto touch-none overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring",
          round ? "w-64 rounded-full border-[14px] border-[#fbf6ea] shadow-[0_2px_10px_rgb(60_35_15/0.3)]" : "w-full rounded-lg",
          held ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ aspectRatio: ratio }}
      >
        {/* a local file, next/image can't do anything with it */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img.src}
          alt="Your photo"
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: `${w * 100}%`,
            height: `${h * ratio * 100}%`,
            left: `${(0.5 + crop.x - w / 2) * 100}%`,
            top: `${(0.5 / ratio + crop.y - h / 2) * ratio * 100}%`,
          }}
        />
      </div>
      <label className="mx-auto flex max-w-xs items-center gap-3 text-muted-foreground">
        <ZoomIn className="size-4 shrink-0" />
        <span className="sr-only">Zoom</span>
        <input type="range" min={1} max={3} step={0.01} value={crop.zoom} disabled={disabled} onChange={(e) => set({ ...crop, zoom: Number(e.target.value) })} className="h-6 w-full accent-primary" />
      </label>
    </div>
  );
}
