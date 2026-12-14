import type { Metadata } from "next";
import Reports from "@/components/vendor/Reports";

export const metadata: Metadata = { title: "Sales Report" };

export default function Page() {
  return <Reports />;
}
