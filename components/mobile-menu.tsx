"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./wordmark";

export type NavLink = { href: string; label: string };

type MobileMenuProps = {
  links: NavLink[];
  studioName: string;
  footnote: string;
};

/**
 * Full-screen section index for small screens, built on <dialog> so focus
 * containment, Escape to close and focus return come from the browser.
 */
export function MobileMenu({ links, studioName, footnote }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Close the menu if the viewport grows into the desktop layout.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onChange = () => {
      if (desktop.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  function openMenu() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={openMenu}
        className="inline-flex size-10 items-center justify-center border border-line text-bone transition-colors hover:border-line-strong hover:bg-bone/5 md:hidden"
      >
        <Menu aria-hidden="true" className="size-[1.125rem]" strokeWidth={1.5} />
        <span className="sr-only">Open menu</span>
      </button>

      <dialog
        id="mobile-menu"
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink p-0 text-bone backdrop:bg-ink/80 motion-safe:open:animate-[menu-in_0.5s_var(--ease-cinematic)]"
      >
        <div className="flex min-h-full flex-col">
          <div className="shell flex h-16 shrink-0 items-center justify-between">
            <Wordmark name={studioName} className="text-[0.8125rem]" />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex size-10 items-center justify-center border border-line text-bone transition-colors hover:border-line-strong hover:bg-bone/5"
            >
              <X aria-hidden="true" className="size-[1.125rem]" strokeWidth={1.5} />
              <span className="sr-only">Close menu</span>
            </button>
          </div>

          <nav aria-label="Sections" className="shell flex flex-1 flex-col justify-center py-12">
            <ol className="border-t border-line">
              {links.map((link, index) => (
                <li key={link.href} className="border-b border-line">
                  <a
                    href={link.href}
                    onClick={closeMenu}
                    className="group flex items-baseline gap-5 py-5 transition-colors hover:text-accent"
                  >
                    <span className="caps w-6 text-subtle tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-[2.5rem] leading-none font-light tracking-[-0.015em]">
                      {link.label}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <p className="shell caps pb-8 text-subtle">{footnote}</p>
        </div>
      </dialog>
    </>
  );
}
