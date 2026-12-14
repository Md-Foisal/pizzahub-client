import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <LogoMark className="size-16 rotate-12" />
      <p className="mt-6 font-heading text-7xl font-semibold text-primary">404</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold">This slice went missing</h1>
      <p className="mt-2 max-w-md text-muted-foreground">The page you&apos;re after isn&apos;t here. Maybe somebody ate it.</p>
      <div className="mt-7 flex gap-3">
        <Button asChild className="rounded-full"><Link href="/">Go home</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link href="/menu">Browse menu</Link></Button>
      </div>
    </div>
  );
}
