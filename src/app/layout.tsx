import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import DoorIntro from "@/components/layout/DoorIntro";
import Providers from "@/components/layout/Providers";
import RoomLight from "@/components/layout/RoomLight";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const body = Funnel_Sans({ variable: "--font-body", subsets: ["latin"] });
// kept the old var name so every font-heading class picks it up
const display = Funnel_Display({ variable: "--font-serif-display", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PizzaHub | Hot pizza from local shops",
    template: "%s | PizzaHub",
  },
  description: "Find local pizza shops, browse their menus and order for the day you want.",
  openGraph: { type: "website", siteName: "PizzaHub", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <DoorIntro />
          <Navbar />
          <RoomLight />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
