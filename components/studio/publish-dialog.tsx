"use client";

import { ArrowRight, Check, Download, X } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Release } from "@/content/types";
import { copyToClipboard } from "@/lib/clipboard";
import { drawQr, qrModules, qrPng } from "@/lib/qr";
import { CoverImage } from "../cover-image";
import { GeneratedCover } from "../generated-cover";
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

/** "Your release page is live": shown as a modal dialog after Publish. */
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
      className="st-modal"
    >
      {published ? (
        <>
          <div className="st-modal-head">
            <span className="st-live-badge">
              <span className="st-led" aria-hidden="true" />
              Live on Firstlight
            </span>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="st-close">
              <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
            </button>
          </div>

          <h2 id="publish-title" className="st-modal-title">
            Your release page is live
          </h2>
          <div id="publish-summary" className="st-pub-summary">
            <span className="st-pub-thumb" aria-hidden="true">
              <SummaryCover release={published.release} />
            </span>
            <span className="st-pub-text">
              <span className="st-pub-title">{published.release.title}</span>
              <span className="st-pub-artist">{published.release.artist}</span>
            </span>
          </div>

          <div className="st-url-row">
            <input
              readOnly
              value={published.url}
              aria-label="Release link"
              onFocus={(event) => event.currentTarget.select()}
              className="st-url-input"
            />
            <button type="button" onClick={copy} className="st-btn st-btn-dark st-btn-sm">
              {copied ? (
                <>
                  Copied
                  <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />
                </>
              ) : (
                "Copy URL"
              )}
            </button>
          </div>

          <QrPanel url={published.url} slug={published.release.slug} onDownload={() => toast.show("QR code downloaded")} />

          {published.coverLeftOut || !published.saved ? (
            <ul className="st-modal-notes">
              {published.coverLeftOut ? (
                <li>
                  Uploaded covers are too large to travel in a link, so other people see the page without it. Paste an
                  image address to share the cover too.
                </li>
              ) : null}
              {!published.saved ? (
                <li>This browser didn’t keep a copy, but the link above still holds the whole page.</li>
              ) : null}
            </ul>
          ) : null}

          <div className="st-modal-actions">
            {/* A full page load, so the release page reads the link's #fragment fresh. */}
            <a href={published.url} className="st-publish">
              Open Release Page
              <ArrowRight aria-hidden="true" className="st-publish-arrow" strokeWidth={2.25} />
            </a>
            <button type="button" onClick={() => dialog.current?.close()} className="st-btn st-btn-light st-btn-block">
              Keep Editing
            </button>
          </div>
        </>
      ) : null}
      {toast.element}
    </dialog>
  );
}

function SummaryCover({ release }: { release: Release }) {
  if (release.artworkUrl) return <CoverImage src={release.artworkUrl} alt="" className="st-cover-media" />;
  if (release.cover) {
    return (
      <GeneratedCover
        recipe={release.cover}
        framing="square"
        title={release.title}
        artist={release.artist}
        kind={release.kind || (release.type === "film" ? "Short Film" : "Single")}
        className="st-cover-media"
      />
    );
  }
  return <span className="st-pub-mono">FL</span>;
}

function QrPanel({ url, slug, onDownload }: { url: string; slug: string; onDownload: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const modules = useMemo(() => qrModules(url), [url]);

  useEffect(() => {
    if (canvas.current && modules) drawQr(canvas.current, modules, 4);
  }, [modules]);

  if (!modules) {
    return (
      <div className="st-qr">
        <p className="st-muted">
          This link holds too much to fit in a QR code. Shorten the description or credits for one, or share the link.
        </p>
      </div>
    );
  }

  function download() {
    if (!modules) return;
    const link = document.createElement("a");
    link.href = qrPng(modules);
    link.download = `firstlight-${slug}-qr.png`;
    link.click();
    onDownload();
  }

  return (
    <div className="st-qr">
      <canvas ref={canvas} className="st-qr-code" role="img" aria-label="QR code for the release link" />
      <div className="st-qr-text">
        <p className="st-qr-title">Poster QR Badge</p>
        <p className="st-muted">Opens this release page when scanned. Download a print-ready PNG.</p>
        <button type="button" className="st-chip" onClick={download}>
          <Download aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
          Download QR PNG
        </button>
      </div>
    </div>
  );
}
