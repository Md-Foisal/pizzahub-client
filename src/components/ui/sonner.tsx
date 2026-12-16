"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { cn } from "@/lib/utils"

// rubber stamp on the slip. the message already says what happened, so screen readers skip it
function Stamp({ text, className }: { text: string; className: string }) {
  return (
    <span aria-hidden className={cn("block -rotate-6 rounded-[3px] border-2 border-current px-1.5 py-0.5 font-heading text-[11px] leading-none font-extrabold tracking-wider uppercase", className)}>
      {text}
    </span>
  )
}

// every toast is a little kitchen slip with a torn bottom edge, see .slip in globals.css
const Toaster = (props: ToasterProps) => (
  <Sonner
    closeButton
    icons={{
      success: <Stamp text="Done" className="text-[#2A6B42]" />,
      error: <Stamp text="Sorry" className="text-[#B52D17]" />,
      warning: <Stamp text="Careful" className="text-[#8A5200]" />,
      info: <Stamp text="Note" className="text-[#5B4636]" />,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: "slip flex w-[var(--width)] items-center gap-3 px-4 pt-3.5 pb-5 text-sm",
        content: "min-w-0 flex-1",
        title: "leading-snug font-semibold",
        description: "mt-0.5 opacity-80",
        icon: "shrink-0",
        actionButton: "shrink-0 cursor-pointer font-semibold underline underline-offset-4",
        // order-last moves it from the corner bubble to the end of the line
        closeButton: "order-last grid size-6 shrink-0 cursor-pointer place-items-center opacity-60 hover:opacity-100 [&_svg]:size-3.5",
      },
    }}
    {...props}
  />
)

export { Toaster }
