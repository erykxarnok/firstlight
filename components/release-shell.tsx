import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ShareButton } from "./share-button";

type ReleaseShellProps = {
  share: { title: string; text: string; path: string };
  children: ReactNode;
};

/** The release page's frame: its top bar, in the Alabaster look. */
export function ReleaseShell({ share, children }: ReleaseShellProps) {
  return (
    <div className="rv">
      <div className="rv-wash" aria-hidden="true" />
      <header className="rv-bar">
        <div className="rv-bar-inner">
          <Link href="/studio" className="rv-pill">
            <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Studio
          </Link>
          <Link href="/" className="rv-wordmark" aria-label="FIRSTLIGHT home">
            <span className="rv-word-first">First</span>
            <span className="rv-word-light">Light</span>
            <span className="rv-beam" aria-hidden="true" />
          </Link>
          <div className="rv-bar-end">
            <ShareButton {...share} className="rv-pill rv-pill-sage" />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
