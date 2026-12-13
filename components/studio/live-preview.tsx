"use client";

import { Sparkles, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, type PointerEvent } from "react";
import { FORMAT_PLATFORMS, PLATFORMS } from "@/content/types";
import { getFormatLine, normalizeUrl } from "@/lib/release";
import { effectiveCover, type StudioState, type Theme } from "@/lib/studio-model";
import { PlatformIcon } from "../platform-icon";
import { CoverArt, draftFraming } from "./cover-art";
import { Choice } from "./studio-fields";

type PreviewProps = { state: StudioState };

/** "Obsidian" or "Alabaster": the published page's look. */
export function ThemeToggle({ theme, onChange, name }: { theme: Theme; onChange: (theme: Theme) => void; name: string }) {
  return (
    <Choice
      label="Release page theme"
      name={name}
      variant="segment"
      options={["dark", "light"] as const}
      value={theme}
      text={(value) => (value === "dark" ? "Obsidian" : "Alabaster")}
      onChange={onChange}
    />
  );
}

export function LiveLabel() {
  return (
    <span className="st-live-label">
      <span className="st-led" aria-hidden="true" />
      Live Preview
    </span>
  );
}

/** The release page in miniature, redrawn as the form changes. */
export function StagePreview({ state }: PreviewProps) {
  const card = useRef<HTMLDivElement>(null);
  const { format, theme } = state;
  const draft = state.drafts[format];
  const music = format === "music";
  const cover = effectiveCover(draft);
  const links = FORMAT_PLATFORMS[format].flatMap((key) =>
    normalizeUrl(draft.links[key] ?? "") ? [{ key, label: PLATFORMS.find((p) => p.key === key)!.label }] : [],
  );
  const credits = draft.credits.filter((c) => c.role.trim() && c.name.trim()).length;
  const tracks = draft.tracks.filter((t) => t.title.trim()).length;
  const formatLine = getFormatLine({ type: format, kind: draft.kind, releaseDate: draft.date.trim(), runtime: draft.runtime });

  // A gentle tilt toward the pointer, only with a mouse and when motion is welcome.
  function tilt(event: PointerEvent<HTMLDivElement>) {
    const element = card.current;
    if (!element || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    element.style.transform = `rotateY(${((x - 0.5) * 8).toFixed(2)}deg) rotateX(${((0.5 - y) * 6).toFixed(2)}deg)`;
    element.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    element.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  }

  function untilt() {
    if (card.current) card.current.style.transform = "";
  }

  return (
    <div className="st-tilt">
      <div ref={card} className="st-stage" data-theme={theme} onPointerMove={tilt} onPointerLeave={untilt}>
        <div className="st-stage-sheen" aria-hidden="true" />
        <div className="st-artifact" aria-hidden="true">
          {music ? (
            <div className="st-vinyl">
              <div className="st-vinyl-record">
                <div className="st-vinyl-spin" />
              </div>
              <div className="st-sleeve">
                <CoverArt cover={cover} format={format} draft={draft} />
                <span className="st-eq-pill">
                  <span className="st-eq">
                    <i />
                    <i />
                    <i />
                  </span>
                  Stereo
                </span>
              </div>
            </div>
          ) : (
            <div className="st-frame" data-framing={draftFraming(format, draft)}>
              <CoverArt cover={cover} format={format} draft={draft} />
              <FrameMarks />
            </div>
          )}
        </div>

        <div className="st-stage-meta">
          <span className="st-format-badge">{formatLine}</span>
          <div>
            <p className="st-stage-title">{draft.title.trim() || (music ? "Untitled Song" : "Untitled Film")}</p>
            <p className="st-stage-subline">
              {music ? null : <span>Directed by</span>}
              <span className="st-stage-artist">{draft.creator.trim() || (music ? "Artist" : "Director")}</span>
              {music && draft.date.trim() ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{draft.date.trim()}</span>
                </>
              ) : null}
            </p>
          </div>
          {draft.genres.length ? (
            <div className="st-pills">
              {draft.genres.map((genre) => (
                <span key={genre} className="st-mood-pill">
                  {genre}
                </span>
              ))}
            </div>
          ) : null}
          <p className="st-stage-desc">
            {draft.description.trim() ||
              (music
                ? "Your liner note, sound tags, and streaming links appear here."
                : "Your logline, screening specs, laurels, and watch links appear here.")}
          </p>
          {music && draft.highlight.trim() ? <blockquote className="st-lyric">“{draft.highlight.trim()}”</blockquote> : null}
          {!music && draft.laurels.length ? (
            <div className="st-pills">
              {draft.laurels.slice(0, 3).map((laurel) => (
                <span key={laurel} className="st-laurel">
                  <Sparkles aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.25} />
                  {laurel}
                </span>
              ))}
            </div>
          ) : null}
          {tracks || credits ? (
            <div className="st-pills">
              {tracks ? <span className="st-meta-chip">{tracks === 1 ? "1 Track" : `${tracks} Tracks`}</span> : null}
              {credits ? <span className="st-meta-chip">{credits === 1 ? "1 Credit" : `${credits} Credits`}</span> : null}
            </div>
          ) : null}
          {links.length ? (
            <ul className="st-pills" aria-label="Links">
              {links.map((link) => (
                <li key={link.key} className="st-link-pill">
                  <PlatformIcon platform={link.key} className="size-[13px]" />
                  {link.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function FrameMarks() {
  return (
    <>
      <span className="st-mark st-mark-tl" />
      <span className="st-mark st-mark-tr" />
      <span className="st-mark st-mark-bl" />
      <span className="st-mark st-mark-br" />
    </>
  );
}

type SheetProps = PreviewProps & {
  open: boolean;
  onClose: () => void;
  onTheme: (theme: Theme) => void;
};

/** Phones and tablets: the preview as a bottom sheet, opened from the floating button. */
export function PreviewSheet({ state, open, onClose, onTheme }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  // Next keeps the Studio mounted (hidden) after navigating away; close the
  // sheet then, so it is not open again on the way back.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="st-sheet"
      aria-labelledby="studio-sheet-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {open ? (
        <div className="st-sheet-body">
          <div className="st-sheet-head">
            <h2 id="studio-sheet-title" className="st-sheet-title">
              <LiveLabel />
            </h2>
            <div className="st-sheet-tools">
              <ThemeToggle theme={state.theme} onChange={onTheme} name="studio-theme-sheet" />
              <button type="button" className="st-close" aria-label="Close preview" onClick={() => dialog.current?.close()}>
                <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
              </button>
            </div>
          </div>
          <StagePreview state={state} />
        </div>
      ) : null}
    </dialog>
  );
}

