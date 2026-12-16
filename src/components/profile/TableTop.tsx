import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

// same names as CLOTHS on the server, the patterns are in globals.css
export const CLOTHS = [
  { id: "tomato", name: "Tomato check" },
  { id: "basil", name: "Basil check" },
  { id: "lemon", name: "Lemon stripe" },
  { id: "kraft", name: "Butcher paper" },
  { id: "slate", name: "Slate board" },
] as const;

// ready photos for anyone without one of their own, files in public/covers. same names as COVER_PHOTOS on the server
export const COVER_PHOTOS = [
  { id: "oven", name: "Wood oven" },
  { id: "dough", name: "Fresh dough" },
  { id: "pizza", name: "Pizza board" },
  { id: "terrace", name: "Terrace table" },
] as const;

export const coverSrc = (id: string) => `/covers/${id}.webp`;

// the picture behind the table, or nothing when it's a drawn cloth
function photoOf(cover?: string | null) {
  if (!cover) return null;
  if (cover.startsWith("https://")) return cover;
  return COVER_PHOTOS.some((p) => p.id === cover) ? coverSrc(cover) : null;
}

function Fork() {
  return (
    <svg viewBox="0 0 22 130" className="cutlery h-28 sm:h-32" aria-hidden>
      <path d="M4 3v27c0 8 3 11 5 13l-1 78a3 3 0 0 0 6 0l-1-78c2-2 5-5 5-13V3h-2v25h-2.500V3h-2v25H8.500V3h-2v25H6V3z" />
    </svg>
  );
}

function Knife() {
  return (
    <svg viewBox="0 0 22 130" className="cutlery h-28 sm:h-32" aria-hidden>
      <path d="M8 3c7 6 9 24 8 45 0 5-2 8-3 9l1 64a3 3 0 0 1-6 0z" />
    </svg>
  );
}

interface Props {
  cover?: string | null;
  image?: string | null;
  name: string;
  // sits on the rim of the plate
  plateAction?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

// the cover is a table laid for one: cloth, plate with the photo on it, fork and knife
export default function TableTop({ cover, image, name, plateAction, children, className }: Props) {
  const photo = photoOf(cover);
  return (
    <div className={cn("cloth grid overflow-hidden", className)} data-cloth={photo ? undefined : cover || "tomato"}>
      {photo && <Image src={photo} alt="" fill priority sizes="(max-width: 1024px) 100vw, 1100px" className="-z-10 object-cover" />}
      <div className="flex min-w-0 flex-col items-center justify-center gap-6 px-5 py-8 sm:flex-row sm:justify-start sm:gap-10 sm:px-10">
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <Fork />
          <div className="plate relative grid size-36 place-items-center rounded-full sm:size-44">
            <Avatar className="size-[70%] after:border-black/10">
              <AvatarImage src={image || undefined} alt={name} className="object-cover" />
              <AvatarFallback className="bg-[#f3dfbd] font-heading text-3xl font-semibold text-[#8f2a17]">{initials(name)}</AvatarFallback>
            </Avatar>
            {plateAction}
          </div>
          <Knife />
        </div>
        {children}
      </div>
    </div>
  );
}
