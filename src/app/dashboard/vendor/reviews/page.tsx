import type { Metadata } from "next";
import ReviewsInbox from "@/components/vendor/ReviewsInbox";

export const metadata: Metadata = { title: "Reviews" };

export default function Page() {
  return <ReviewsInbox />;
}
