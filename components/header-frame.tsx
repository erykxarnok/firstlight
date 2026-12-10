"use client";

import { useSyncExternalStore, type ReactNode } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const isScrolled = () => window.scrollY > 24;
const isScrolledOnServer = () => false;

/** Fixed header that is transparent over the hero and solid once the page scrolls. */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, isScrolled, isScrolledOnServer);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-linear-to-b from-ink/60 to-transparent bg-no-repeat transition-[background-color,border-color] duration-500 data-scrolled:border-line data-scrolled:bg-ink/85 data-scrolled:backdrop-blur-xl"
    >
      {children}
    </header>
  );
}
