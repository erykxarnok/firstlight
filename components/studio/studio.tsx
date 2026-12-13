"use client";

import { ArrowLeft, ArrowRight, Eye, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { FORMAT_PLATFORMS, type ReleaseType } from "@/content/types";
import {
  finishQuickStart,
  getQuickStart,
  getServerQuickStart,
  quickStartMessage,
  subscribeQuickStart,
  type QuickStart,
} from "@/lib/quick-start";
import { normalizeUrl, parseVideo, releaseLink, releaseSlug, slugify, storeRelease } from "@/lib/release";
import { getSavedStudio, saveStudio } from "@/lib/studio-draft";
import {
  FORMAT_CONFIG,
  createDraft,
  createStudio,
  draftHasContent,
  draftToRelease,
  sampleDraft,
  type Draft,
  type StudioState,
  type Theme,
} from "@/lib/studio-model";
import { useToast } from "../toast";
import { CoverCard } from "./cover-card";
import { CreditsCard } from "./credits-card";
import { DetailsCard } from "./details-card";
import { LinksCard } from "./links-card";
import { LiveLabel, PreviewSheet, StagePreview, ThemeToggle } from "./live-preview";
import { PublishDialog, type Published } from "./publish-dialog";
import { FIELD_IDS, type CardProps, type Errors, type FieldKey } from "./studio-fields";
import { VideoCard } from "./video-card";

const noSubscribe = () => () => {};

function validate(format: ReleaseType, draft: Draft): Errors {
  const music = format === "music";
  const found: Errors = {};
  if (!draft.title.trim()) found.title = music ? "Enter a song title." : "Enter a film title.";
  if (!draft.creator.trim()) found.creator = music ? "Enter the artist’s name." : "Enter the director’s name.";
  const upload = draft.cover.kind === "image" && draft.cover.source === "upload";
  if (draft.coverInput.trim() && !upload && !normalizeUrl(draft.coverInput)) {
    found.cover = "Enter an image address that starts with https://.";
  }
  if (draft.video.trim() && !parseVideo(draft.video)) found.video = "Paste a YouTube or Vimeo link.";
  for (const key of FORMAT_PLATFORMS[format]) {
    const value = draft.links[key] ?? "";
    if (value.trim() && !normalizeUrl(value)) found[`link-${key}`] = "Enter a web address (https://…).";
  }
  return found;
}

export function Studio() {
  // The format and title picked in the home page's quick start, if any.
  const quickStart = useSyncExternalStore(subscribeQuickStart, getQuickStart, getServerQuickStart);
  // False on the server and while hydrating: saved drafts are read after that.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const host = useSyncExternalStore(noSubscribe, () => window.location.host, () => "");
  const toast = useToast(undefined, { aboveFab: true });

  const [studio, setStudio] = useState<StudioState>(createStudio);
  const [restored, setRestored] = useState(false);
  const [takenQuickStart, setTakenQuickStart] = useState<QuickStart | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [published, setPublished] = useState<Published | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // ---------------------------------------------------------------- saved drafts and quick start

  // Once in the browser, take in the saved drafts, then any quick start on top
  // of them: its format, and its title if it has one. A quick start can also
  // arrive later, as the router keeps the Studio (hidden) after you leave it.
  // Set while rendering, the way React suggests for state that follows a changing value.
  if (hydrated && (!restored || quickStart !== takenQuickStart)) {
    let next = studio;
    if (!restored) {
      setRestored(true);
      next = getSavedStudio() ?? next;
    }
    if (quickStart !== takenQuickStart) {
      setTakenQuickStart(quickStart);
      if (quickStart) {
        const { type, title } = quickStart;
        const before = next.drafts[type];
        const hadDraft = draftHasContent(before);
        const draft = title ? { ...before, title, slug: "", slugEdited: false, sample: false } : before;
        next = { ...next, format: type, drafts: { ...next.drafts, [type]: draft } };
        toast.show(quickStartMessage(quickStart, hadDraft ? type : undefined));
      }
    }
    if (next !== studio) {
      setStudio(next);
      setErrors({});
    }
  }

  // Once taken in, the quick start is spent: a later visit starts from the drafts.
  useEffect(() => {
    if (quickStart) finishQuickStart(quickStart.id);
  }, [quickStart]);

  useEffect(() => {
    if (restored) saveStudio(studio);
  }, [studio, restored]);

  // ---------------------------------------------------------------- editing

  const { format, theme } = studio;
  const draft = studio.drafts[format];
  const formatName = FORMAT_CONFIG[format].name;

  const update = useCallback((change: (draft: Draft) => Draft) => {
    setStudio((current) => ({
      ...current,
      drafts: { ...current.drafts, [current.format]: change(current.drafts[current.format]) },
    }));
  }, []);

  const clearError = useCallback((key: FieldKey) => {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const setTheme = (next: Theme) => setStudio((current) => ({ ...current, theme: next }));

  function switchFormat(next: ReleaseType) {
    setStudio((current) => ({ ...current, format: next }));
    setErrors({});
  }

  function fillSample() {
    if (draftHasContent(draft) && !draft.sample && !window.confirm(`Replace your ${formatName.toLowerCase()} draft with the sample?`)) {
      return;
    }
    update(() => sampleDraft(format));
    setErrors({});
    toast.show(`Sample ${formatName.toLowerCase()} filled in`);
  }

  function reset() {
    if (draftHasContent(draft) && !window.confirm(`Clear your ${formatName.toLowerCase()} draft? This can’t be undone.`)) {
      return;
    }
    update(() => createDraft(format));
    setErrors({});
    toast.show(`${formatName} draft cleared`);
  }

  // ---------------------------------------------------------------- publish

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(format, draft);
    setErrors(found);

    const order: FieldKey[] = ["title", "creator", "cover", "video", ...FORMAT_PLATFORMS[format].map((key) => `link-${key}` as const)];
    const firstInvalid = order.find((key) => found[key]);
    if (firstInvalid) {
      setAttempt((count) => count + 1);
      const field = document.getElementById(FIELD_IDS[firstInvalid]);
      field?.focus({ preventScroll: true });
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      field?.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
      toast.show(found[firstInvalid]!.replace(/\.$/, ""));
      return;
    }

    const release = draftToRelease(studio);
    if (!release) return;
    const saved = storeRelease(release);
    const path = await releaseLink(release);
    setPublished({
      release,
      url: new URL(path, window.location.origin).toString(),
      saved,
      coverLeftOut: release.artworkUrl.startsWith("data:"),
    });
  }

  const cardProps: CardProps = { format, draft, update, errors, clearError, notify: toast.show, attempt };
  const slugValue = draft.slugEdited ? draft.slug : draft.title.trim() ? releaseSlug(draft.title) : "";

  return (
    <div className="st-root" data-format={format}>
      <div className="st-wash" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />

      <header className="st-bar">
        <div className="st-bar-inner">
          <div className="st-bar-side">
            <Link href="/" className="st-pill">
              <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              Home
            </Link>
            <span className="st-badge">
              <span className="st-led" aria-hidden="true" />
              Studio
            </span>
          </div>

          <Link href="/" className="st-wordmark" aria-label="FIRSTLIGHT home">
            <span className="st-word-first">First</span>
            <span className="st-word-light">Light</span>
            <span aria-hidden="true" className="st-wordmark-beam" />
          </Link>

          <div className="st-bar-side">
            <button type="button" className="st-pill st-pill-lime" onClick={fillSample}>
              Fill Sample
            </button>
            <button type="button" className="st-pill st-pill-reset" onClick={reset} aria-label={`Reset the ${formatName.toLowerCase()} draft`}>
              <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              <span className="st-reset-text" aria-hidden="true">
                Reset
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="st-shell">
        <div className="st-hero">
          <h1 className="st-hero-title">
            Shape your{" "}
            <span className="st-accent-wrap">
              <span className="st-accent">release</span>
              <span aria-hidden="true" className="st-gleam" />
            </span>
          </h1>
          <p className="st-hero-sub">Everything your audience needs to listen, watch, and explore — in one link.</p>
        </div>

        <div className="st-split">
          <form noValidate onSubmit={publish} className="st-form" aria-label="Release details">
            <fieldset className="st-card st-format">
              <legend className="sr-only">Release format</legend>
              <div className="st-format-grid">
                {(["music", "film"] as const).map((option) => (
                  <label key={option} className="st-format-option">
                    <input
                      type="radio"
                      name="studio-format"
                      value={option}
                      checked={format === option}
                      onChange={() => switchFormat(option)}
                      className="st-choice-input"
                    />
                    <span className="st-format-icon" aria-hidden="true">
                      {option === "music" ? <VinylMark /> : <FilmMark />}
                    </span>
                    <span className="st-format-label">{FORMAT_CONFIG[option].name}</span>
                    <span className="st-format-dot" aria-hidden="true" />
                  </label>
                ))}
              </div>
            </fieldset>

            <DetailsCard key={`details-${format}`} {...cardProps} />
            <CoverCard key={`cover-${format}`} {...cardProps} />
            <VideoCard {...cardProps} />
            <CreditsCard {...cardProps} />
            <LinksCard {...cardProps} />

            <section className="st-card st-publish-card" aria-labelledby="studio-publish-heading">
              <h2 id="studio-publish-heading" className="sr-only">
                Publish
              </h2>
              <div className="st-slug">
                <label htmlFor="studio-slug" className="st-slug-host">
                  <span className="sr-only">Page address: </span>
                  {host}/r/
                </label>
                <input
                  id="studio-slug"
                  className="st-slug-input"
                  type="text"
                  maxLength={60}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="release-name"
                  value={slugValue}
                  onChange={(event) => {
                    const slug = event.target.value.toLowerCase().replace(/\s+/g, "-");
                    update((d) => ({ ...d, slug, slugEdited: true }));
                  }}
                  onBlur={(event) => {
                    const typed = event.target.value.trim();
                    update((d) => ({ ...d, slug: typed ? slugify(typed) : "", slugEdited: Boolean(typed) }));
                  }}
                />
              </div>
              <button type="submit" className="st-publish">
                Publish &amp; Get URL
                <ArrowRight aria-hidden="true" className="st-publish-arrow" strokeWidth={2.25} />
              </button>
            </section>
          </form>

          <aside className="st-stage-col" aria-label="Live preview">
            <div className="st-stage-frame">
              <div className="st-stage-toolbar">
                <LiveLabel />
                <ThemeToggle theme={theme} onChange={setTheme} name="studio-theme" />
              </div>
              <StagePreview state={studio} />
            </div>
          </aside>
        </div>
      </main>

      <button type="button" className="st-fab" aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
        <Eye aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
        Live Preview
      </button>

      <PreviewSheet state={studio} open={sheetOpen} onClose={() => setSheetOpen(false)} onTheme={setTheme} />
      <PublishDialog published={published} onClose={() => setPublished(null)} />
      {published ? null : toast.element}
    </div>
  );
}

function VinylMark() {
  return (
    <svg className="st-format-vinyl" width="26" height="26" viewBox="0 0 36 36" fill="none">
      <circle cx="18" cy="18" r="16" fill="#0C1A11" stroke="#C4FF3A" strokeOpacity="0.45" strokeWidth="1.3" />
      <circle cx="18" cy="18" r="11.5" stroke="#C4FF3A" strokeOpacity="0.22" strokeWidth="0.9" />
      <circle cx="18" cy="18" r="5" fill="#C4FF3A" />
      <circle cx="18" cy="18" r="1.8" fill="#0C1A11" />
    </svg>
  );
}

function FilmMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
      <rect x="5" y="7" width="26" height="6" rx="2" fill="#C4FF3A" />
      <path d="M10 7L13 13M17 7L20 13M24 7L27 13" stroke="#0C1A11" strokeWidth="1.6" />
      <rect x="5" y="13.5" width="26" height="16" rx="3" fill="#0C1A11" stroke="#C4FF3A" strokeOpacity="0.55" strokeWidth="1.2" />
      <polygon points="15.5,18 22.5,21.5 15.5,25" fill="#C4FF3A" />
    </svg>
  );
}
