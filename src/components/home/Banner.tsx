"use client";

import { ArrowRight, Clock, Star, Store } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { heroImage, heroSide } from "./images";

export default function Banner() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,oklch(0.93_0.07_65),transparent_55%),radial-gradient(ellipse_at_bottom_right,oklch(0.9_0.08_35/.5),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,oklch(0.3_0.06_45),transparent_55%)]">
      <div className="container-x grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <span className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-4 py-1.5 text-sm font-medium">
            <span className="size-2 rounded-full bg-primary" /> Fresh from neighbourhood ovens
          </span>
          <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Hot &amp; Fresh Pizza <span className="text-primary italic">Delivered</span> to Your Door
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Browse menus from pizza shops near you, pick the day you want it and track the order till it reaches your table. No calls, no waiting on hold.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild className="h-12 rounded-full px-7 text-base">
              <Link href="/menu">
                Explore Pizza Menu <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 rounded-full px-7 text-base">
              <Link href="/signup">
                <Store className="size-4" /> List your restaurant
              </Link>
            </Button>
          </div>
          <dl className="mt-10 flex flex-wrap gap-8">
            <div>
              <dt className="text-sm text-muted-foreground">Partner kitchens</dt>
              <dd className="font-heading text-2xl font-semibold">40+</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Pies on the menu</dt>
              <dd className="font-heading text-2xl font-semibold">300+</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Avg. rating</dt>
              <dd className="flex items-center gap-1 font-heading text-2xl font-semibold">
                4.8 <Star className="size-5 fill-amber-400 text-amber-400" />
              </dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          className="relative mx-auto w-full max-w-lg"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
        >
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border-8 border-card shadow-2xl">
            <Image src={heroImage} alt="Fresh pizza with basil and mozzarella" fill priority sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
          </div>
          <motion.div
            className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border bg-card p-3 pr-5 shadow-xl sm:-left-10"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="relative size-14 overflow-hidden rounded-xl">
              <Image src={heroSide} alt="Margherita" fill sizes="56px" className="object-cover" />
            </div>
            <div>
              <p className="text-sm font-semibold">Margherita just baked</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3" /> pick any delivery day
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
