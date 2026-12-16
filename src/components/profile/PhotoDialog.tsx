"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { uploadImage } from "@/components/shared/ImageUploader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import CropFrame, { cutPhoto, loadPhoto, START } from "./CropFrame";

interface Props {
  trigger: React.ReactNode;
  title: string;
  text: string;
  ratio: number;
  // width of the saved photo in px
  width: number;
  round?: boolean;
  onSave: (url: string) => Promise<boolean>;
  onRemove?: () => Promise<boolean>;
  // shown above the drop area, the cover puts its tablecloths here
  children?: React.ReactNode;
}

// pick or drop a photo, move it into place, then it's uploaded and saved in one go
export default function PhotoDialog({ trigger, title, text, ratio, width, round, onSave, onRemove, children }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState(START);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => () => void (img && URL.revokeObjectURL(img.src)), [img]);

  async function take(file?: File) {
    if (!file) return;
    try {
      setImg(await loadPhoto(file));
      setCrop(START);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  function close() {
    setOpen(false);
    setImg(null);
  }

  async function run(job: () => Promise<boolean>) {
    setBusy(true);
    try {
      if (await job()) close();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && (v ? setOpen(true) : close())}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className={cn("max-h-[92vh] overflow-y-auto p-6", round ? "sm:max-w-md" : "sm:max-w-2xl")}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">{title}</DialogTitle>
          <DialogDescription>{img ? "Drag the photo to move it, use the slider to zoom." : text}</DialogDescription>
        </DialogHeader>
        {img ? (
          <>
            <CropFrame img={img} ratio={ratio} round={round} crop={crop} onChange={setCrop} disabled={busy} />
            <div className="flex gap-3">
              <Button variant="outline" className="h-10 flex-1" onClick={() => input.current?.click()} disabled={busy}>Other photo</Button>
              <Button className="h-10 flex-1" disabled={busy} onClick={() => run(async () => onSave(await uploadImage(await cutPhoto(img, ratio, crop, width), true)))}>
                {busy && <Loader2 className="size-4 animate-spin" />} {busy ? "Saving" : "Use this photo"}
              </Button>
            </div>
          </>
        ) : (
          <>
            {children}
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                take(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-9 text-center transition-colors",
                over ? "border-primary bg-accent" : "hover:border-primary/60 hover:bg-accent/50",
              )}
            >
              <ImageUp className="size-6 text-primary" />
              <span className="font-medium">Choose a photo<span className="hidden sm:inline"> or drop it here</span></span>
              <span className="text-xs text-muted-foreground">You can move and zoom it before it&apos;s saved</span>
            </button>
            {onRemove && (
              <Button variant="ghost" className="justify-self-center text-destructive" disabled={busy} onClick={() => run(onRemove)}>
                {busy && <Loader2 className="size-4 animate-spin" />} Remove photo
              </Button>
            )}
          </>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
