"use client";

import { ArrowLeft, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ShareButton } from "./share-button";

type ReleaseShellProps = {
  theme: "dark" | "light";
  share: { title: string; text: string; path: string };
  children: ReactNode;
};

/**
 * The release page's frame: its top bar and its theme. The page opens in the
 * theme its author chose; visitors can switch it for themselves.
 */
export function ReleaseShell({ theme: initialTheme, share, children }: ReleaseShellProps) {
  const [theme, setTheme] = useState(initialTheme);
  const next = theme === "dark" ? "Alabaster" : "Obsidian";

  return (
    <div className="rv" data-theme={theme}>
      <header className="rv-bar">
        <div className="rv-bar-inner">
          <Link href="/" className="rv-pill">
            <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Home
          </Link>
          <Link href="/" className="rv-wordmark" aria-label="FIRSTLIGHT home">
            <span className="rv-word-first">First</span>
            <span className="rv-word-light">Light</span>
          </Link>
          <div className="rv-bar-side">
            <button type="button" className="rv-pill" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? (
                <Sun aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              ) : (
                <Moon aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              )}
              <span className="sr-only">Switch to </span>
              {next}
              <span className="sr-only"> theme</span>
            </button>
            <Link href="/studio" className="rv-pill rv-pill-create">
              Create Yours
            </Link>
            <ShareButton {...share} className="rv-pill rv-pill-lime" />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
