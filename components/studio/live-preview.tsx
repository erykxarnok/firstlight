"use client";

import { ArrowRight, ArrowUpRight, Copy, Pause, Play, Sparkles, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { FORMAT_PLATFORMS, PLATFORMS } from "@/content/types";
import { formatRuntime, getFormatLine, linkAction, normalizeUrl, parseVideo } from "@/lib/release";
import { effectiveCover, type StudioState } from "@/lib/studio-model";
import { PlatformIcon } from "../platform-icon";
import { CoverArt, draftFraming } from "./cover-art";

type PreviewProps = { state: StudioState };

export function LiveLabel() {
  return (
    <span className="st-live-label">
      <span className="st-led" aria-hidden="true" />
      Live Preview
    </span>
  );
}

type Drawer = "" | "tracks" | "credits" | "info" | "specs";

/** The release card in miniature, redrawn as the form changes. */
export function StagePreview({ state }: PreviewProps) {
  const card = useRef<HTMLDivElement>(null);
  const drawerId = useId();
  const [playing, setPlaying] = useState(false);
  const [drawer, setDrawer] = useState<Drawer>("");

  const { format } = state;
  const draft = state.drafts[format];
  const music = format === "music";
  const cover = effectiveCover(draft);
  const video = parseVideo(draft.video);
  const links = FORMAT_PLATFORMS[format].flatMap((key) => {
    const href = normalizeUrl(draft.links[key] ?? "");
    return href ? [{ key, href, label: PLATFORMS.find((p) => p.key === key)!.label }] : [];
  });
  const credits = draft.credits.filter((c) => c.role.trim() && c.name.trim());
  const tracks = draft.tracks.filter((t) => t.title.trim());
  const formatLine = getFormatLine({ type: format, kind: draft.kind, releaseDate: draft.date.trim(), runtime: draft.runtime });
  const runtime = formatRuntime(draft.runtime);
  const quote = music ? draft.highlight.trim() : draft.note.trim();
  const specs = [
    ["Aspect ratio", draft.aspectRatio],
    ["Runtime", runtime],
    ["Language", draft.language.trim()],
    ["Pipeline", draft.pipeline.trim()],
    ["Studio", draft.studio.trim()],
  ].filter(([, value]) => value);
  const info = [
    ["Format", draft.kind],
    ["Duration", draft.duration.trim()],
    ["Label", draft.label.trim() || "Independent"],
  ].filter(([, value]) => value);

  // A drawer whose rows have all been cleared closes by itself.
  const open: Drawer =
    (drawer === "tracks" && !tracks.length) || (drawer === "credits" && !credits.length) || (drawer === "info" && !music) || (drawer === "specs" && music)
      ? ""
      : drawer;
  const toggle = (next: Drawer) => setDrawer(open === next ? "" : next);

  // A gentle tilt toward the pointer, only with a mouse and when motion is welcome.
  function tilt(event: PointerEvent<HTMLDivElement>) {
    const element = card.current;
    if (!element || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    element.style.transform = `rotateY(${((x - 0.5) * 9).toFixed(2)}deg) rotateX(${((0.5 - y) * 7).toFixed(2)}deg)`;
  }

  function untilt() {
    if (card.current) card.current.style.transform = "";
  }

  const aura: CSSProperties =
    cover.kind === "image"
      ? { backgroundImage: `url(${JSON.stringify(cover.src)})` }
      : { background: "radial-gradient(circle at 60% 30%, #c4ff3a, #e7f7be 65%, transparent 100%)" };

  const playLabel = playing ? "Pause the preview motion" : "Play the preview motion";
  const playButton = (className: string) => (
    <button type="button" className={className} aria-label={playLabel} aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>
      {playing ? (
        <Pause aria-hidden="true" className="size-3.5" fill="currentColor" strokeWidth={0} />
      ) : (
        <Play aria-hidden="true" className="size-3.5 translate-x-px" fill="currentColor" strokeWidth={0} />
      )}
    </button>
  );

  return (
    <div className="st-tilt">
      <div ref={card} className="st-alab" data-playing={playing || undefined} onPointerMove={tilt} onPointerLeave={untilt}>
        <div className="st-alab-hero">
          <div className="st-alab-aura" style={aura} aria-hidden="true" />
          <div className="st-alab-fade" aria-hidden="true" />
          <div className="st-alab-hud">
            <span className="st-hw-badge">
              {music ? (
                <>
                  <span className="st-eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  Stereo
                </>
              ) : (
                <>
                  <span className="st-led st-led-sm" aria-hidden="true" />
                  {[draft.aspectRatio, runtime].filter(Boolean).join(" · ")}
                </>
              )}
            </span>
          </div>
          <div className="st-alab-art">
            {music ? (
              <div className="st-vinyl">
                <div className="st-vinyl-record" aria-hidden="true">
                  <div className="st-vinyl-spin" />
                </div>
                <div className="st-sleeve">
                  <CoverArt cover={cover} format={format} draft={draft} />
                  {playButton("st-center-play")}
                </div>
              </div>
            ) : (
              <div className="st-frame" data-framing={draftFraming(format, draft)}>
                <CoverArt cover={cover} format={format} draft={draft} />
                {playButton("st-center-play")}
              </div>
            )}
          </div>
        </div>

        <div className="st-alab-body">
          <div className="st-alab-identity">
            <span className="st-status-pill">{formatLine}</span>
            <p className="st-alab-title">{draft.title.trim() || (music ? "Untitled Song" : "Untitled Film")}</p>
            <p className="st-alab-creator">
              {music ? null : <span className="st-directed">Directed by </span>}
              {draft.creator.trim() || (music ? "Artist" : "Director")}
            </p>
            {draft.genres.length ? (
              <div className="st-alab-genres">
                {draft.genres.map((genre) => (
                  <span key={genre} className="st-genre-pill">
                    {genre}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="st-teaser">
            {playButton("st-teaser-play")}
            <div className="st-teaser-mid">
              <div className="st-teaser-top">
                <span className="st-teaser-name">
                  {music ? tracks[0]?.title.trim() || "Music video" : draft.videoLabel}
                </span>
                <span>{video ? (video.provider === "youtube" ? "YouTube" : "Vimeo") : "No video yet"}</span>
              </div>
              <div className="st-wave" aria-hidden="true">
                {Array.from({ length: 14 }, (_, index) => (
                  <span key={index} style={{ animationDelay: `${(index * 0.07).toFixed(2)}s` }} />
                ))}
              </div>
            </div>
          </div>

          <p className="st-alab-story">
            {draft.description.trim() ||
              (music
                ? "Your liner note, sound tags, and streaming links appear here."
                : "Your logline, screening specs, and watch links appear here.")}
          </p>

          {quote ? (
            <figure className="st-quote">
              <blockquote className="st-quote-text">“{quote}”</blockquote>
              <figcaption className="st-quote-tag">{music ? "Lyric Highlight" : "Director’s Note"}</figcaption>
            </figure>
          ) : null}

          {!music && draft.laurels.length ? (
            <div className="st-alab-genres">
              {draft.laurels.slice(0, 3).map((laurel) => (
                <span key={laurel} className="st-laurel-pill">
                  <Sparkles aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.25} />
                  {laurel}
                </span>
              ))}
            </div>
          ) : null}

          <div className="st-bento">
            {music ? (
              <BentoCell label="Tracks" value={String(tracks.length || 1)} drawer="tracks" open={open} enabled={tracks.length > 0} onToggle={toggle} controls={drawerId} />
            ) : (
              <BentoCell label="Format" value={draft.kind} />
            )}
            <BentoCell label="Credits" value={String(credits.length)} drawer="credits" open={open} enabled={credits.length > 0} onToggle={toggle} controls={drawerId} />
            {music ? (
              <BentoCell label="Label" value={draft.label.trim() || draft.duration.trim() || draft.kind} drawer="info" open={open} enabled onToggle={toggle} controls={drawerId} />
            ) : (
              <BentoCell label="Specs" value={draft.aspectRatio} drawer="specs" open={open} enabled onToggle={toggle} controls={drawerId} />
            )}
          </div>

          {open ? (
            <dl id={drawerId} className="st-bento-drawer">
              {open === "tracks"
                ? tracks.map((track, index) => (
                    <div key={track.id} className="st-bd-row">
                      <dt>
                        <span className="st-bd-num">{String(index + 1).padStart(2, "0")}</span>
                        {track.title}
                      </dt>
                      <dd className="st-bd-mono">{track.duration}</dd>
                    </div>
                  ))
                : null}
              {open === "credits"
                ? credits.map((credit) => (
                    <div key={credit.id} className="st-bd-row">
                      <dt className="st-bd-key">{credit.role}</dt>
                      <dd>{credit.name}</dd>
                    </div>
                  ))
                : null}
              {open === "info" || open === "specs"
                ? (open === "info" ? info : specs).map(([key, value]) => (
                    <div key={key} className="st-bd-row">
                      <dt className="st-bd-key">{key}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))
                : null}
            </dl>
          ) : null}

          {links.length ? (
            <div className="st-deck">
              <a className="st-deck-primary" href={links[0].href} target="_blank" rel="noopener noreferrer">
                <span className="st-deck-primary-text">
                  <PlatformIcon platform={links[0].key} className="size-4" />
                  {linkAction(links[0].key, links[0].label)}
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {links.length > 1 ? (
                <ul className="st-deck-grid">
                  {links.slice(1).map((link) => (
                    <li key={link.key}>
                      <a className="st-deck-tile" href={link.href} target="_blank" rel="noopener noreferrer">
                        <span className="st-deck-tile-left">
                          <span className="st-deck-icon">
                            <PlatformIcon platform={link.key} className="size-[13px]" />
                          </span>
                          <span className="st-deck-name">{link.label}</span>
                        </span>
                        <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 opacity-60" strokeWidth={2.25} />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

type BentoCellProps = {
  label: string;
  value: string;
  drawer?: Drawer;
  open?: Drawer;
  enabled?: boolean;
  onToggle?: (drawer: Drawer) => void;
  controls?: string;
};

function BentoCell({ label, value, drawer, open, enabled, onToggle, controls }: BentoCellProps) {
  const content = (
    <>
      <span className="st-bento-k">{label}</span>
      <span className="st-bento-v">{value}</span>
    </>
  );
  if (!drawer || !enabled || !onToggle) return <div className="st-bento-cell">{content}</div>;
  const expanded = open === drawer;
  return (
    <button
      type="button"
      className="st-bento-cell"
      data-clickable
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      onClick={() => onToggle(drawer)}
    >
      {content}
    </button>
  );
}

/** The page address under the preview: a tap copies the shareable link. */
export function SlugPill({ text, onCopy, className }: { text: string; onCopy: () => void; className: string }) {
  return (
    <button type="button" className={className} onClick={onCopy}>
      <Copy aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
      <span className="st-slug-text">{text}</span>
      <span className="sr-only"> — copy the shareable link</span>
    </button>
  );
}

type SheetProps = PreviewProps & {
  open: boolean;
  onClose: () => void;
  slugText: string;
  onCopy: () => void;
  onFullPage: () => void;
  /** The Studio's toast, shown above the sheet while it is open. */
  toast: ReactNode;
};

/** Phones and tablets: the preview as a bottom sheet, opened from the floating button. */
export function PreviewSheet({ state, open, onClose, slugText, onCopy, onFullPage, toast }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; startY: number; dy: number } | null>(null);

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

  // Drag the handle down to close.
  function onDragStart(event: PointerEvent<HTMLDivElement>) {
    drag.current = { id: event.pointerId, startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    panel.current?.setAttribute("data-dragging", "");
  }

  function onDragMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId || !panel.current) return;
    state.dy = Math.max(0, event.clientY - state.startY);
    panel.current.style.transform = `translateY(${state.dy}px)`;
  }

  function onDragEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    const element = panel.current;
    element?.removeAttribute("data-dragging");
    if (element) element.style.transform = "";
    if (state.dy > 90) dialog.current?.close();
  }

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
        <div ref={panel} className="st-sheet-panel">
          <div
            className="st-sheet-drag"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
            aria-hidden="true"
          >
            <span className="st-sheet-handle" />
          </div>
          <div className="st-sheet-head">
            <h2 id="studio-sheet-title" className="st-sheet-title">
              <LiveLabel />
            </h2>
            <button type="button" className="st-close" aria-label="Close preview" onClick={() => dialog.current?.close()}>
              <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
            </button>
          </div>
          <div className="st-sheet-scroll">
            <StagePreview state={state} />
          </div>
          <div className="st-sheet-foot">
            <SlugPill text={slugText} onCopy={onCopy} className="st-slug-pill st-slug-pill-grow" />
            <button type="button" className="st-btn st-btn-dark st-btn-sm" onClick={onFullPage}>
              Full Page
              <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      ) : null}
      {open ? toast : null}
    </dialog>
  );
}
