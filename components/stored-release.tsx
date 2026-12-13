"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Release } from "@/content/types";
import { decodeCompressedRelease, decodeRelease, readStoredReleases, releasePath } from "@/lib/release";
import { ReleaseView } from "./release-view";
import { BrandMark } from "./brand-mark";
import { MessagePage } from "./message-page";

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
      <div className="rv" aria-busy="true">
        <div className="rv-bar">
          <div className="rv-bar-inner">
            <span aria-hidden="true" />
            <BrandMark />
            <span aria-hidden="true" />
          </div>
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
      <MessagePage
        label="Release not found"
        title="This link has no release in it."
        actions={[
          { href: "/studio", label: "Open Studio", primary: true },
          { href: "/r/all-the-blue-hills", label: "See the sample" },
        ]}
      >
        <p>
          Release pages made in the Studio travel inside their link. Open the full link you were sent,
          including everything after the <span className="rv-mono-hash">#</span>, or make a new page.
        </p>
      </MessagePage>
    );
  }

  return <ReleaseView release={found.release} sharePath={found.sharePath} />;
}
