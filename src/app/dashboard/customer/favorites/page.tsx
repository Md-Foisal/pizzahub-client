import type { Metadata } from "next";
import Favorites from "@/components/customer/Favorites";

export const metadata: Metadata = { title: "Favorites" };

export default function Page() {
  return <Favorites />;
}
