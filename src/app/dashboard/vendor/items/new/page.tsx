import type { Metadata } from "next";
import AddItem from "@/components/vendor/AddItem";

export const metadata: Metadata = { title: "Add Menu Item" };

export default function Page() {
  return <AddItem />;
}
