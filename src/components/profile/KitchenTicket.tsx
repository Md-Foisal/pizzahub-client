import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";

// what a shop reads on an order from this customer, follows the form while they type
export default function KitchenTicket({ name, image, address }: { name: string; image?: string | null; address: string }) {
  return (
    <div className="slip px-5 pt-5 pb-8">
      <p className="border-b border-dashed border-[#b9a68a] pb-3 text-sm text-[#6b5846]">On the kitchen&apos;s ticket</p>
      <div className="mt-4 flex items-center gap-3">
        <Avatar className="size-11">
          <AvatarImage src={image || undefined} alt="" className="object-cover" />
          <AvatarFallback className="bg-[#f3dfbd] font-semibold text-[#8f2a17]">{initials(name)}</AvatarFallback>
        </Avatar>
        <p className="min-w-0 font-heading text-lg leading-tight font-semibold break-words">{name.trim() || "Your name"}</p>
      </div>
      <p className="mt-4 text-sm text-[#6b5846]">Bring it to</p>
      <p className="font-medium break-words whitespace-pre-line">{address.trim() || "You write it on each order"}</p>
    </div>
  );
}
