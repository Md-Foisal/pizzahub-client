import { XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Payment Cancelled" };

export default function Page() {
  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-3xl border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive">
          <XCircle className="size-9" />
        </div>
        <h1 className="mt-5 font-heading text-3xl font-semibold">Payment cancelled</h1>
        <p className="mt-2 text-muted-foreground">No worries, nothing was charged. You&apos;re still on your current plan and can upgrade any time.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full"><Link href="/dashboard/vendor/subscription">Back to plans</Link></Button>
          <Button asChild variant="outline" className="rounded-full"><Link href="/dashboard/vendor">Dashboard</Link></Button>
        </div>
      </div>
    </div>
  );
}
