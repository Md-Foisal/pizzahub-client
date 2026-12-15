import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import SignInForm from "@/components/auth/SignInForm";
import { getItemPreview, shopName, shorten } from "@/lib/preview";

// item pages need a login, so whatsapp, facebook and the rest follow a shared pizza link and land here.
// show them the pizza, not a sign in form
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ redirect?: string | string[] }> }): Promise<Metadata> {
  const { redirect } = await searchParams;
  const id = typeof redirect === "string" ? /^\/menu\/([a-f0-9]{24})$/i.exec(redirect)?.[1] : undefined;
  const item = id ? await getItemPreview(id) : null;
  if (!item) return { title: "Sign In" };
  return {
    title: "Sign In",
    openGraph: {
      type: "website",
      siteName: "PizzaHub",
      title: `${item.itemName} from ${shopName(item)}`,
      description: shorten(item.description),
      images: [{ url: `/menu/${id}/opengraph-image`, width: 1200, height: 630, alt: item.itemName }],
    },
  };
}

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back" text="Sign in to order, track your pies or run your shop.">
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
