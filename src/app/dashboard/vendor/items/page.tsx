import type { Metadata } from "next";
import MyItems from "@/components/vendor/MyItems";

export const metadata: Metadata = { title: "My Menu Items" };

export default function Page() {
  return <MyItems />;
}
