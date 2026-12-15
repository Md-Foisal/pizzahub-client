import type { Metadata } from "next";
import Banner from "@/components/home/Banner";
import Categories from "@/components/home/Categories";
import FeaturedItems from "@/components/home/FeaturedItems";
import HowItWorks from "@/components/home/HowItWorks";
import Testimonials from "@/components/home/Testimonials";
import VendorBand from "@/components/home/VendorBand";
import WhyChoose from "@/components/home/WhyChoose";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Banner />
      <FeaturedItems />
      <Categories />
      <WhyChoose />
      <HowItWorks />
      <VendorBand />
      <Testimonials />
    </>
  );
}
