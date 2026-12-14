import { LogoMark } from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <LogoMark className="size-12 animate-spin [animation-duration:1.4s]" />
      <p className="text-sm text-muted-foreground">Warming up the oven...</p>
    </div>
  );
}
