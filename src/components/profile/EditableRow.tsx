"use client";

import { Loader2, Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 border-t py-6 first:border-t-0 first:pt-0 md:grid-cols-[13rem_1fr] md:gap-8">
      <div>
        {htmlFor ? <Label htmlFor={htmlFor} className="text-base font-semibold">{label}</Label> : <p className="text-base font-semibold">{label}</p>}
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

interface Props {
  id: string;
  label: string;
  hint?: string;
  value: string;
  // shown while there is nothing saved
  empty?: string;
  placeholder?: string;
  maxLength: number;
  autoComplete?: string;
  // more than one line turns it into a textarea
  rows?: number;
  counter?: boolean;
  onChange: (value: string) => void;
  onSave: () => Promise<boolean>;
  onCancel: () => void;
}

// plain text with a pen. a click opens only this line, enter saves it and escape puts it back
export default function EditableRow({ id, label, hint, value, empty, placeholder, maxLength, autoComplete, rows, counter, onChange, onSave, onCancel }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const pen = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // keep the keyboard where the person is: in the field while it's open, back on the pen after
  useEffect(() => {
    if (open) {
      const end = field.current?.value.length ?? 0;
      field.current?.focus();
      field.current?.setSelectionRange(end, end);
    } else if (wasOpen.current) pen.current?.focus();
    wasOpen.current = open;
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    if (await onSave()) setOpen(false);
    setBusy(false);
  }

  function cancel() {
    onCancel();
    setOpen(false);
  }

  if (!open)
    return (
      <Row label={label} hint={hint}>
        <button
          ref={pen}
          type="button"
          onClick={() => setOpen(true)}
          data-edit={id}
          className="group -mx-3 -my-2 flex w-[calc(100%+1.5rem)] items-start gap-3 rounded-lg px-3 py-2 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="sr-only">Edit {label.toLowerCase()}:</span>
          <span className={cn("min-w-0 text-[17px] leading-7 break-words whitespace-pre-line", value ? "font-medium" : "text-muted-foreground")}>{value || empty}</span>
          <Pencil aria-hidden className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-[color,rotate] group-hover:-rotate-12 group-hover:text-primary motion-reduce:transition-none" />
        </button>
      </Row>
    );

  const shared = {
    ref: field,
    id,
    value,
    maxLength,
    autoComplete,
    placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape" && !busy) cancel();
    },
  };

  return (
    <Row label={label} hint={hint} htmlFor={id}>
      <form onSubmit={submit} noValidate className="animate-in duration-200 fade-in-0 motion-reduce:animate-none">
        {rows ? <Textarea {...shared} rows={rows} className="bg-card" /> : <Input {...shared} className="h-11 bg-card" />}
        <div className="mt-3 flex items-center gap-2">
          <Button type="submit" disabled={busy} className="h-9 px-5">
            {busy && <Loader2 className="size-4 animate-spin" />} Save
          </Button>
          <Button type="button" variant="ghost" disabled={busy} onClick={cancel} className="h-9 px-3">Cancel</Button>
          {counter && <p className="ml-auto text-xs text-muted-foreground tabular-nums">{maxLength - value.length} left</p>}
        </div>
      </form>
    </Row>
  );
}
