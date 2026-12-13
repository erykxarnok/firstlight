"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import type { Release } from "@/content/types";
import { decodeCompressedRelease, decodeRelease, readStoredReleases, releasePath } from "@/lib/release";
import { ReleaseView } from "./release-view";
import { SiteFooter } from "./site-footer";

/** What the link's #fragment holds, once read. */
type LinkState = { status: "server" } | { status: "reading" } | { status: "read"; hash: string; release: Release | null };

const SERVER: LinkState = { status: "server" };
const READING: LinkState = { status: "reading" };

// Compressed links (#z=) decode asynchronously; each fragment is decoded once
// and kept here, so the snapshot below stays the same object between renders.
const decoded = new Map<string, LinkState>();
const listeners = new Set<() => void>();

function readLink(hash: string): LinkState {
  const known = decoded.get(hash);
  if (known) return known;
  const params = new URLSearchParams(hash.slice(1));
  const compressed = params.get("z");
  const plain = params.get("r");
  let state: LinkState;
  if (compressed) {
    state = READING;
    void decodeCompressedRelease(compressed).then((release) => {
      decoded.set(hash, { status: "read", hash, release });
      for (const listener of listeners) listener();
    });
  } else {
    state = { status: "read", hash, release: plain ? decodeRelease(plain) : null };
  }
  decoded.set(hash, state);
  return state;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("hashchange", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getLink = () => readLink(window.location.hash);
const getServerLink = () => SERVER;

/**
 * A release made in the Studio. It is read from the link itself (#z=… or the
 * older #r=…), so the link works on any device, or else from this browser's
 * saved releases.
 */
export function StoredRelease({ slug }: { slug: string }) {
  const link = useSyncExternalStore(subscribe, getLink, getServerLink);

  const found = useMemo(() => {
    if (link.status !== "read") return undefined;
    const saved = readStoredReleases().find((r) => r.slug === slug) ?? null;
    const fromLink = link.release;
    if (fromLink?.slug !== slug) return saved ? { release: saved, sharePath: releasePath(saved) } : null;
    // Share the link as it came, rather than encoding it again.
    const sharePath = `/r/${slug}${link.hash}`;
    // Uploaded covers are too large for the link; the device that made the
    // release still has the cover in its saved copy.
    if (!fromLink.artworkUrl && saved?.artworkUrl.startsWith("data:")) {
      return { release: { ...fromLink, artworkUrl: saved.artworkUrl }, sharePath };
    }
    return { release: fromLink, sharePath };
  }, [link, slug]);

  // Before the browser has read the link: an empty page of the same shape.
  if (found === undefined) {
    return (
      <div className="rv" data-theme="dark" aria-busy="true">
        <div className="rv-bar">
          <div className="rv-bar-inner h-[38px]" />
        </div>
        <main className="rv-main">
          <div className="rv-card h-[420px]" />
          <p className="sr-only">Loading release…</p>
        </main>
      </div>
    );
  }

  if (found === null) {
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

  return <ReleaseView release={found.release} sharePath={found.sharePath} />;
}
