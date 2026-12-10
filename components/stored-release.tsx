"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { decodeRelease, readStoredReleases, releasePath } from "@/lib/release";
import { ReleaseView } from "./release-view";
import { SiteFooter } from "./site-footer";

const SERVER = "server";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The link's #r= data. Strings compare by value, so this snapshot is stable. */
const getHash = () => window.location.hash;

/**
 * A release made in the Studio. It is read from the link itself (#r=…), so
 * the link works on any device, or else from this browser's saved releases.
 */
export function StoredRelease({ slug }: { slug: string }) {
  const hash = useSyncExternalStore(subscribe, getHash, () => SERVER);

  const release = useMemo(() => {
    if (hash === SERVER) return undefined;
    const data = new URLSearchParams(hash.slice(1)).get("r");
    const fromLink = data ? decodeRelease(data) : null;
    const saved = readStoredReleases().find((r) => r.slug === slug) ?? null;
    if (fromLink?.slug !== slug) return saved;
    // Uploaded covers are too large for the link; the device that made the
    // release still has the cover in its saved copy.
    if (!fromLink.artworkUrl && saved?.artworkUrl.startsWith("data:")) {
      return { ...fromLink, artworkUrl: saved.artworkUrl };
    }
    return fromLink;
  }, [hash, slug]);

  // Before the browser has read the link: an empty sheet of the same shape.
  if (release === undefined) {
    return (
      <div className="mx-auto max-w-170 px-4 pt-6 pb-14" aria-busy="true">
        <div className="mb-4 h-[38px]" />
        <div className="sheet p-5 sm:p-6">
          <div className="aspect-16/10 rounded-[26px] bg-white/50" />
          <p className="sr-only">Loading release…</p>
        </div>
      </div>
    );
  }

  if (release === null) {
    return (
      <div className="mx-auto max-w-170 animate-page-in px-4 pt-6 pb-14">
        <header className="mb-4">
          <Link href="/" className="btn-pill">
            <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Home
          </Link>
        </header>
        <main className="sheet p-7 sm:p-9">
          <p className="section-label">Release not found</p>
          <h1 className="mt-3 text-[32px] leading-[1.05] font-extrabold tracking-[-0.04em]">
            This link has no release in it.
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-[1.6] font-medium text-ink-soft">
            Release pages made in the Studio travel inside their link. Open the full link you were
            sent, including everything after the <span className="font-mono font-semibold">#</span>,
            or make a new page.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/studio" className="btn-pill btn-pill-dark">
              Open Studio
            </Link>
            <Link href="/r/all-the-blue-hills" className="btn-pill">
              See the sample
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return <ReleaseView release={release} sharePath={releasePath(release)} />;
}
