"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// copies the current page link so owners can paste it anywhere
export default function ShareButton() {
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Shop link copied, share it anywhere!");
    } catch {
      toast.error("Couldn't copy the link, copy it from the address bar");
    }
  }

  return (
    <Button onClick={copy} variant="outline" className="rounded-full">
      <Share2 className="size-4" /> Share this shop
    </Button>
  );
}
