import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <LogoMark className="size-14" />
      <p className="mt-6 font-heading text-7xl font-semibold text-primary">404</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-muted-foreground">We couldn&apos;t find that page. It may have moved or the link is wrong.</p>
      <div className="mt-7 flex gap-3">
        <Button asChild className="rounded-full"><Link href="/">Go home</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link href="/menu">Browse menu</Link></Button>
      </div>
    </div>
  );
}
