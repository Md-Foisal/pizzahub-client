"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <h1 className="font-heading text-3xl font-semibold">Oops, the oven tripped</h1>
      <p className="mt-2 max-w-md text-muted-foreground">Something broke on this page. Try again, and if it keeps happening come back in a bit.</p>
      <Button className="mt-6 rounded-full" onClick={reset}>Try again</Button>
    </div>
  );
}
