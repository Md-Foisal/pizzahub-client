import type { Metadata } from "next";
import EditItem from "@/components/vendor/EditItem";

export const metadata: Metadata = { title: "Update Menu Item" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditItem id={id} />;
}
