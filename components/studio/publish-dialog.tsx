"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Release } from "@/content/types";
import { copyToClipboard } from "@/lib/clipboard";
import { useToast } from "../toast";

export type Published = {
  release: Release;
  /** Full shareable address, with the release data in its #fragment. */
  url: string;
  /** The browser kept a copy for this device. */
  saved: boolean;
  /** An uploaded cover was left out of the link (too large to carry). */
  coverLeftOut: boolean;
};

type PublishDialogProps = {
  published: Published | null;
  onClose: () => void;
};

/** "Your Release Page Is Live": shown as a modal dialog after Publish. */
export function PublishDialog({ published, onClose }: PublishDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (published && !element.open) element.showModal();
    if (!published && element.open) element.close();
  }, [published]);

  // Next keeps the Studio mounted (hidden) after navigating away; close the
  // dialog then, so it is not open again on the way back.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (!published) return;
    if (await copyToClipboard(published.url)) {
      setCopied(true);
      toast.show("Shareable link copied");
    } else {
      toast.show("Select the link and copy it");
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="publish-title"
      aria-describedby="publish-summary"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto w-[calc(100%-32px)] max-w-110 rounded-[32px] border border-white/85 bg-stone p-6 text-forest shadow-[0_32px_80px_rgb(19_34_21/0.28)] backdrop:bg-forest/48 backdrop:backdrop-blur-[6px] open:animate-fade-in sm:p-7"
    >
      {published ? (
        <>
          <div className="flex items-center justify-between">
            <span className="badge bg-lime">
              <span className="size-[7px] rounded-full bg-forest" aria-hidden="true" />
              Live
            </span>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="btn-pill h-[34px] px-3"
            >
              <X aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
            </button>
          </div>

          <h2 id="publish-title" className="mt-[18px] text-[26px] leading-[1.1] font-extrabold tracking-[-0.03em]">
            Your Release Page Is Live
          </h2>
          <p id="publish-summary" className="mt-1.5 text-[13.5px] font-medium text-forest-muted">
            {published.release.title} — {published.release.artist}. Share this link anywhere.
          </p>

          <div className="mt-[18px] flex items-center gap-2 rounded-2xl border border-forest/11 bg-white py-1.5 pr-1.5 pl-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest">
            <input
              readOnly
              value={published.url}
              aria-label="Release link"
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] font-semibold text-forest outline-none"
            />
            <button type="button" onClick={copy} className="btn-pill btn-pill-lime h-[34px]">
              {copied ? (
                <>
                  Copied
                  <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />
                </>
              ) : (
                "Copy Link"
              )}
            </button>
          </div>

          {published.coverLeftOut || !published.saved ? (
            <ul className="mt-3 flex flex-col gap-1.5 text-[12.5px] leading-normal font-medium text-forest-muted">
              {published.coverLeftOut ? (
                <li>
                  Uploaded covers are too large to travel in a link, so other people see the page
                  without it. Paste an image address to share the cover too.
                </li>
              ) : null}
              {!published.saved ? (
                <li>This browser didn&apos;t keep a copy, but the link above still holds the whole page.</li>
              ) : null}
            </ul>
          ) : null}

          <div className="mt-5 flex flex-col gap-2.5">
            {/* A full page load, so the release page reads the link's #fragment fresh. */}
            <a href={published.url} className="btn-primary">
              Open Release Page
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
            </a>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="h-[46px] w-full rounded-full text-[13.5px] font-bold text-forest-muted transition-colors hover:bg-forest/6 hover:text-forest"
            >
              Edit Details
            </button>
          </div>
        </>
      ) : null}
      {toast.element}
    </dialog>
  );
}
