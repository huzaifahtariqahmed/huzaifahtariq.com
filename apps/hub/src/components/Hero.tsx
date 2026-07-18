"use client";

import { motion, useReducedMotion } from "motion/react";
import type { SiteContent } from "@/lib/content";

export function Hero({ site }: { site: SiteContent }) {
  const reduce = useReducedMotion();
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <section className="mx-auto grid min-h-[92svh] max-w-6xl items-center gap-12 px-6 pt-24 md:grid-cols-[1.4fr_1fr]">
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.15 } } }}
      >
        <motion.p variants={item} className="label mb-6 text-accent">
          huzaifahtariq.com
        </motion.p>
        <motion.h1
          variants={item}
          className="font-display text-[clamp(3.2rem,9vw,6.5rem)] leading-[0.95] tracking-tight"
        >
          {site.name}
        </motion.h1>
        <motion.p variants={item} className="mt-8 max-w-xl text-lg leading-relaxed opacity-80">
          {site.tagline}
        </motion.p>
      </motion.div>

      <motion.figure
        initial={{ opacity: 0, y: reduce ? 0 : 24, rotate: reduce ? 0 : -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: reduce ? 0 : -1.5 }}
        transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto aspect-[3/4] w-64 border border-fg/15 p-2 md:w-full md:max-w-xs"
      >
        <picture>
          <source srcSet="/images/portrait-1280.webp" type="image/webp" />
          <img
            src="/images/portrait-1280.jpg"
            alt="Portrait of Huzaifah Tariq"
            className="size-full object-cover"
          />
        </picture>
        <figcaption className="label absolute -bottom-6 right-0 opacity-50">est. index</figcaption>
      </motion.figure>
    </section>
  );
}
