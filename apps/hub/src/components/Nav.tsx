"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { IndexEntry } from "@/lib/content";
import { ThemeToggle } from "@/components/ThemeToggle";

function NavItem({ entry, big = false }: { entry: IndexEntry; big?: boolean }) {
  const cls = big
    ? "font-display text-4xl"
    : "label transition-colors hover:text-accent";
  if (entry.status === "soon") {
    return (
      <span className={`${cls} flex items-center gap-2 opacity-40`}>
        {entry.title}
        <span className="label rounded-full border border-fg/20 px-2 py-0.5 text-[0.55rem]">soon</span>
      </span>
    );
  }
  return (
    <a href={entry.url!} className={`${cls} flex items-center gap-1`}>
      {entry.title}
      {entry.type === "external" && <span aria-hidden>↗</span>}
    </a>
  );
}

export function Nav({ entries }: { entries: IndexEntry[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(57);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setMenuTop(barRef.current?.offsetHeight ?? 57);
    }
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all ${
          scrolled ? "bg-bg/80 backdrop-blur-md border-b border-fg/10" : "bg-transparent"
        }`}
      >
        <nav ref={barRef} className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#top" className="font-display text-xl tracking-tight">
            Huzaifah Tariq
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {entries.map((e) => (
              <NavItem key={e.number} entry={e} />
            ))}
            <ThemeToggle />
          </div>

          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="label text-fg"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 z-30 flex flex-col gap-8 bg-bg px-6 py-12 md:hidden"
            style={{ top: menuTop }}
          >
            {entries.map((e) => (
              <NavItem key={e.number} entry={e} big />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
