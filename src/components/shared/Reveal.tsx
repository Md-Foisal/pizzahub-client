"use client";

import { motion } from "motion/react";

type Props = { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "li" };

// fades a section in once when it scrolls into view
export default function Reveal({ children, delay = 0, className, as = "div" }: Props) {
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
    >
      {children}
    </Tag>
  );
}
