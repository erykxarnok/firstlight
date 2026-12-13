"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, RotateCcw } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { FORMAT_PLATFORMS, type ReleaseType } from "@/content/types";
import { copyToClipboard } from "@/lib/clipboard";
import { normalizeUrl, parseVideo, releaseLink, releaseSlug, slugify, storeRelease } from "@/lib/release";
import { getSavedStudio, saveStudio } from "@/lib/studio-draft";
import {
  FORMAT_CONFIG,
  createDraft,
  createStudio,
  draftHasContent,
  draftSlug,
  draftToRelease,
  previewRelease,
  sampleDraft,
  type Draft,
  type StudioState,
} from "@/lib/studio-model";
import { useToast } from "../toast";
import { CoverCard } from "./cover-card";
import { CreditsCard } from "./credits-card";
import { DetailsCard } from "./details-card";
import { LinksCard } from "./links-card";
import { LiveLabel, PreviewSheet, SlugPill, StagePreview } from "./live-preview";
import { PublishDialog, type Published } from "./publish-dialog";
import { FIELD_IDS, type CardProps, type Errors, type FieldKey } from "./studio-fields";
import { LinkStartCard } from "./link-start-card";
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
  // False on the server and while hydrating: saved drafts are read after that.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const host = useSyncExternalStore(noSubscribe, () => window.location.host, () => "");
  const toast = useToast(undefined, { aboveFab: true });

  const [studio, setStudio] = useState<StudioState>(createStudio);
  const [restored, setRestored] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [published, setPublished] = useState<Published | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // ---------------------------------------------------------------- saved drafts

  // Once in the browser, take in the saved drafts.
  // Set while rendering, the way React suggests for state that follows a changing value.
  if (hydrated && !restored) {
    setRestored(true);
    const saved = getSavedStudio();
    if (saved) setStudio(saved);
  }

  useEffect(() => {
    if (restored) saveStudio(studio);
  }, [studio, restored]);

  // ---------------------------------------------------------------- editing

  const { format } = studio;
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

  // ---------------------------------------------------------------- link & full page

  /** Copies the page's shareable link: the release travels inside it, so it works before publishing too. */
  async function copyLink() {
    if (!draft.title.trim() || !draft.creator.trim()) {
      toast.show(format === "music" ? "Add a song title and artist to get a link" : "Add a film title and director to get a link");
      return;
    }
    const release = draftToRelease(studio);
    if (!release) return;
    const url = new URL(await releaseLink(release), window.location.origin).toString();
    toast.show((await copyToClipboard(url)) ? "Shareable link copied" : "Couldn’t copy. Publish to see the link");
  }

  /** Opens the release page as visitors will see it, from the draft as it is. */
  async function openFullPage() {
    const release = previewRelease(studio);
    if (!release) return;
    // A copy on this device keeps an uploaded cover, which is too large for the link.
    storeRelease(release);
    window.location.assign(await releaseLink(release));
  }

  const cardProps: CardProps = { format, draft, update, errors, clearError, notify: toast.show, attempt };
  const slugValue = draft.slugEdited ? draft.slug : draft.title.trim() ? releaseSlug(draft.title) : "";
  const slugText = `${host}/r/${draftSlug(draft)}`;

  return (
    <div className="st-root" data-format={format}>
      <div className="st-wash" aria-hidden="true" />
      <div className="st-grain" aria-hidden="true" />

      <header className="st-bar">
        <div className="st-bar-inner">
          <div className="st-bar-side">
            <Link href="/" className="st-pill st-pill-home" aria-label="Home">
              <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              <span className="st-home-text" aria-hidden="true">
                Home
              </span>
            </Link>
            <span className="st-badge">
              <span className="st-led" aria-hidden="true" />
              Studio
            </span>
          </div>

          <BrandMark />

          <div className="st-bar-side">
            <button type="button" className="st-pill st-pill-lime" onClick={fillSample} aria-label="Fill Sample">
              <span className="st-sample-prefix">Fill </span>Sample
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
            <LinkStartCard
              format={format}
              drafts={studio.drafts}
              switchFormat={switchFormat}
              update={update}
              clearErrors={() => setErrors({})}
              notify={toast.show}
            />

            <fieldset className="st-format">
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
                    <span>{FORMAT_CONFIG[option].name}</span>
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
                <button type="button" className="st-slug-copy" onClick={copyLink}>
                  Copy
                  <span className="sr-only"> the shareable link</span>
                </button>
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
                <button type="button" className="st-full-btn" onClick={openFullPage}>
                  Full Page
                  <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
                </button>
              </div>
              <StagePreview state={studio} />
              <SlugPill text={slugText} onCopy={copyLink} className="st-slug-pill st-stage-slug" />
            </div>
          </aside>
        </div>
      </main>

      <button type="button" className="st-fab" aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
        <Eye aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
        Live Preview
      </button>

      <PreviewSheet
        state={studio}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        slugText={slugText}
        onCopy={copyLink}
        toast={toast.element}
        onFullPage={() => {
          setSheetOpen(false);
          void openFullPage();
        }}
      />
      <PublishDialog published={published} onClose={() => setPublished(null)} />
      {published || sheetOpen ? null : toast.element}
    </div>
  );
}
