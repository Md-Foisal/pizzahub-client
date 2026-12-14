import type { Metadata } from "next";
import ManageItems from "@/components/admin/ManageItems";

export const metadata: Metadata = { title: "Manage Menu Items" };

export default function Page() {
  return <ManageItems />;
}
