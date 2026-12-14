import Image from "next/image";
import { LogoMark } from "@/components/layout/Logo";

const side = "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=1000&q=75";

export default function AuthShell({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="container-x grid min-h-[calc(100vh-4rem)] items-center gap-10 py-10 lg:grid-cols-2">
      <div className="relative hidden h-full max-h-[680px] overflow-hidden rounded-3xl lg:block">
        <Image src={side} alt="Pizza coming out of the oven" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute bottom-0 p-10 text-white">
          <p className="font-heading text-3xl font-semibold leading-tight">&ldquo;Ordered for my sister&apos;s birthday a week early. Came right on time.&rdquo;</p>
          <p className="mt-3 text-sm text-white/75">Nabila, PizzaHub customer from Mirpur</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <LogoMark className="size-11" />
        <h1 className="mt-5 font-heading text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">{text}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
