"use client";

import { useParams } from "next/navigation";
import ItemSkeleton from "@/components/menu/ItemSkeleton";

export default function Loading() {
  const { id } = useParams<{ id: string }>();
  return <ItemSkeleton id={id} />;
}
