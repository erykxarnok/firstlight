"use client";

import { ArrowLeft, ArrowRight, Check, Image as ImageIcon, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type DragEvent, type FormEvent } from "react";
import { studioSample } from "@/content/studio-sample";
import { PLATFORMS, type PlatformKey, type ReleaseType } from "@/content/types";
import { readCoverFile } from "@/lib/image";
import {
  finishQuickStart,
  getQuickStart,
  getServerQuickStart,
  quickStartMessage,
  subscribeQuickStart,
} from "@/lib/quick-start";
import {
  extractYouTubeId,
  normalizeUrl,
  releasePath,
  releaseSlug,
  sanitizeRelease,
  storeRelease,
  youtubeThumbnail,
} from "@/lib/release";
import { useToast } from "../toast";
import { PublishDialog, type Published } from "./publish-dialog";

type CreditRow = { id: number; role: string; name: string };
type Links = Record<PlatformKey, string>;
type FieldKey = "title" | "artist" | "artwork" | "youtube" | `link-${PlatformKey}`;
type Errors = Partial<Record<FieldKey, string>>;

const EMPTY_LINKS: Links = { spotify: "", apple: "", youtube: "", instagram: "", website: "" };

const STARTER_CREDITS: CreditRow[] = [
  { id: 0, role: "Artist / Director", name: "" },
  { id: 1, role: "Music / Sound", name: "" },
  { id: 2, role: "Visuals / AI Tools", name: "" },
];

const LINK_PLACEHOLDERS: Record<PlatformKey, string> = {
  spotify: "https://open.spotify.com/...",
  apple: "https://music.apple.com/...",
  youtube: "https://youtube.com/...",
  instagram: "https://instagram.com/...",
  website: "https://...",
};

/** Field ids, in the order the form shows them; the first invalid one gets focus. */
const FIELD_IDS: Record<FieldKey, string> = {
  title: "release-title",
  artist: "release-artist",
  artwork: "release-artwork-url",
  youtube: "release-youtube",
  "link-spotify": "link-spotify",
  "link-apple": "link-apple",
  "link-youtube": "link-youtube",
  "link-instagram": "link-instagram",
  "link-website": "link-website",
};

const noSubscribe = () => () => {};

export function StudioForm() {
  // The format and title picked in the home page's quick start, if any.
  const quickStart = useSyncExternalStore(subscribeQuickStart, getQuickStart, getServerQuickStart);
  const toast = useToast(quickStart ? quickStartMessage(quickStart) : undefined);
  const host = useSyncExternalStore(noSubscribe, () => window.location.host, () => "");
  const nextCreditId = useRef(STARTER_CREDITS.length);
  const fileInput = useRef<HTMLInputElement>(null);
  const addCreditButton = useRef<HTMLButtonElement>(null);

  const [type, setType] = useState<ReleaseType>(quickStart?.type ?? "music");
  const [title, setTitle] = useState(quickStart?.title ?? "");
  const [artist, setArtist] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [description, setDescription] = useState("");
  /** The cover in use: an uploaded image (data URL) or a web address. */
  const [artwork, setArtwork] = useState("");
  const [artworkInput, setArtworkInput] = useState("");
  const [brokenArtwork, setBrokenArtwork] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [youtubeInput, setYoutubeInput] = useState("");
  const [credits, setCredits] = useState<CreditRow[]>(STARTER_CREDITS);
  const [links, setLinks] = useState<Links>(EMPTY_LINKS);
  const [sample, setSample] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [published, setPublished] = useState<Published | null>(null);
  const [takenQuickStart, setTakenQuickStart] = useState(quickStart);

  const youtubeId = extractYouTubeId(youtubeInput);
  const slug = releaseSlug(title);
  const artworkBroken = Boolean(artwork) && brokenArtwork === artwork;

  function clearError(key: FieldKey) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  // ---------------------------------------------------------------- quick start

  // A quick start can arrive while this form already exists: the router keeps
  // the Studio, hidden, after you leave it. Take its format, and its title if it
  // has one, and keep everything else already typed. Set while rendering, the
  // way React suggests for state that follows a changing value.
  if (quickStart !== takenQuickStart) {
    setTakenQuickStart(quickStart);
    if (quickStart) {
      const hasDraft = Boolean(
        title.trim() ||
          artist.trim() ||
          releaseDate.trim() ||
          description.trim() ||
          artwork ||
          artworkInput.trim() ||
          youtubeInput.trim() ||
          credits.some((credit) => credit.name.trim()) ||
          Object.values(links).some((link) => link.trim()),
      );
      setType(quickStart.type);
      if (quickStart.title) {
        setTitle(quickStart.title);
        setSample(false);
        clearError("title");
      }
      toast.show(quickStartMessage(quickStart, hasDraft ? type : undefined));
    }
  }

  // Once taken in, the quick start is spent: a later visit starts blank.
  useEffect(() => {
    if (quickStart) finishQuickStart(quickStart.id);
  }, [quickStart]);

  // ---------------------------------------------------------------- cover

  async function applyCoverFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.show("Please choose an image file");
      return;
    }
    try {
      setArtwork(await readCoverFile(file));
      setArtworkInput("");
      clearError("artwork");
      toast.show("Cover artwork uploaded");
    } catch {
      toast.show("That image couldn't be read");
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void applyCoverFile(event.dataTransfer.files[0]);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
  }

  function applyYouTubeCover() {
    if (!youtubeId) {
      toast.show("Paste a valid YouTube URL first");
      document.getElementById(FIELD_IDS.youtube)?.focus();
      return;
    }
    const thumbnail = youtubeThumbnail(youtubeId);
    setArtwork(thumbnail);
    setArtworkInput(thumbnail);
    clearError("artwork");
    toast.show("YouTube cover added");
  }

  // ---------------------------------------------------------------- credits

  function updateCredit(id: number, field: "role" | "name", value: string) {
    setCredits((rows) => rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function addCredit() {
    const id = nextCreditId.current++;
    setCredits((rows) => [...rows, { id, role: "", name: "" }]);
    window.requestAnimationFrame(() => document.getElementById(`credit-role-${id}`)?.focus());
  }

  function removeCredit(id: number) {
    setCredits((rows) => {
      const rest = rows.filter((row) => row.id !== id);
      return rest.length ? rest : [{ id: nextCreditId.current++, role: "", name: "" }];
    });
    addCreditButton.current?.focus();
  }

  // ---------------------------------------------------------------- sample

  function fillSample() {
    setType(studioSample.type);
    setTitle(studioSample.title);
    setArtist(studioSample.artist);
    setReleaseDate(studioSample.releaseDate);
    setDescription(studioSample.description);
    setArtwork(studioSample.artworkUrl);
    setArtworkInput(studioSample.artworkUrl);
    setYoutubeInput(studioSample.youtubeUrl);
    setCredits(studioSample.credits.map((credit) => ({ id: nextCreditId.current++, ...credit })));
    setLinks({ ...EMPTY_LINKS, ...studioSample.links });
    setSample(true);
    setErrors({});
    toast.show("Sample details filled in");
  }

  // ---------------------------------------------------------------- publish

  function validate() {
    const found: Errors = {};
    if (!title.trim()) found.title = "Enter a release title.";
    if (!artist.trim()) found.artist = "Enter the artist or director.";
    if (artworkInput.trim() && !artwork.startsWith("data:") && !normalizeUrl(artworkInput)) {
      found.artwork = "Enter an image address that starts with https://.";
    }
    if (youtubeInput.trim() && !youtubeId) found.youtube = "That isn't a YouTube link or video ID.";
    for (const { key } of PLATFORMS) {
      if (links[key].trim() && !normalizeUrl(links[key])) found[`link-${key}`] = "Enter a web address (https://…).";
    }
    return found;
  }

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);

    const firstInvalid = (Object.keys(FIELD_IDS) as FieldKey[]).find((key) => found[key]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      toast.show(found[firstInvalid]!.replace(/\.$/, ""));
      return;
    }

    const cover = artwork.startsWith("data:") ? artwork : normalizeUrl(artworkInput);
    const release = sanitizeRelease({
      slug,
      type,
      title,
      artist,
      releaseDate,
      description,
      artworkUrl: cover || (youtubeId ? youtubeThumbnail(youtubeId) : ""),
      youtubeId,
      credits: credits.map(({ role, name }) => ({ role, name })),
      links,
      sample,
      videoNote: sample ? studioSample.videoNote : undefined,
    });
    if (!release) return;

    const saved = storeRelease(release);
    setPublished({
      release,
      url: new URL(releasePath(release), window.location.origin).toString(),
      saved,
      coverLeftOut: release.artworkUrl.startsWith("data:"),
    });
  }

  const fieldError = (key: FieldKey) =>
    errors[key] ? (
      <p id={`${FIELD_IDS[key]}-error`} className="mt-1.5 text-xs font-semibold text-[#a33a2b]">
        {errors[key]}
      </p>
    ) : null;

  const invalidProps = (key: FieldKey) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `${FIELD_IDS[key]}-error` } : {};

  return (
    <div className="mx-auto max-w-170 animate-page-in px-4 pt-6 pb-14">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Link href="/" className="btn-pill">
            <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Home
          </Link>
          <p className="inline-flex h-8 items-center gap-1.5 rounded-full bg-forest px-3 text-[11px] font-extrabold tracking-[0.14em] text-paper uppercase">
            <span className="lime-dot" aria-hidden="true" />
            Studio
          </p>
        </div>
        <button type="button" onClick={fillSample} className="btn-pill btn-pill-lime">
          Fill Sample
        </button>
      </header>

      <main className="sheet p-5 sm:p-7">
        <h1 className="text-[32px] leading-[1.05] font-extrabold tracking-[-0.04em]">Create a Release Page</h1>
        <p className="mt-1.5 text-sm font-medium text-forest-muted">
          Add your release details and get a clean shareable link.
        </p>

        <form noValidate onSubmit={publish} className="mt-6 flex flex-col gap-4">
          {/* 01 · Format */}
          <section aria-labelledby="studio-format-heading" className="sub-card">
            <h2 id="studio-format-heading" className="section-label mb-3.5">
              01 · Format
            </h2>
            <div
              role="group"
              aria-labelledby="studio-format-heading"
              className="flex w-full rounded-full border border-forest/11 bg-stone p-1"
            >
              {(
                [
                  ["music", "Music Release"],
                  ["film", "Short Film"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={type === value}
                  onClick={() => setType(value)}
                  className="inline-flex h-[42px] flex-1 items-center justify-center gap-[7px] rounded-full text-[13.5px] font-bold text-forest-muted transition-colors aria-pressed:bg-forest aria-pressed:text-paper"
                >
                  {type === value ? <span className="lime-dot" aria-hidden="true" /> : null}
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* 02 · Core details */}
          <section aria-labelledby="studio-details-heading" className="sub-card">
            <h2 id="studio-details-heading" className="section-label mb-3.5">
              02 · Core Details
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor={FIELD_IDS.title}>
                  Release Title <Required />
                </label>
                <input
                  id={FIELD_IDS.title}
                  className="input-ctrl"
                  type="text"
                  required
                  maxLength={120}
                  autoComplete="off"
                  placeholder="e.g. Midnight Echoes"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setSample(false);
                    clearError("title");
                  }}
                  {...invalidProps("title")}
                />
                {fieldError("title")}
              </div>
              <div>
                <label className="field-label" htmlFor={FIELD_IDS.artist}>
                  Artist or Director <Required />
                </label>
                <input
                  id={FIELD_IDS.artist}
                  className="input-ctrl"
                  type="text"
                  required
                  maxLength={120}
                  autoComplete="off"
                  placeholder="e.g. Kaelen Voss"
                  value={artist}
                  onChange={(event) => {
                    setArtist(event.target.value);
                    setSample(false);
                    clearError("artist");
                  }}
                  {...invalidProps("artist")}
                />
                {fieldError("artist")}
              </div>
              <div>
                <label className="field-label" htmlFor="release-date">
                  Release Date
                </label>
                <input
                  id="release-date"
                  className="input-ctrl"
                  type="text"
                  maxLength={60}
                  autoComplete="off"
                  placeholder="e.g. December 2026"
                  value={releaseDate}
                  onChange={(event) => setReleaseDate(event.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="release-description">
                  Short Description
                </label>
                <textarea
                  id="release-description"
                  className="input-ctrl"
                  maxLength={1200}
                  placeholder="Introduce the track or short film in 1–2 sentences..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 03 · Cover artwork */}
          <section aria-labelledby="studio-artwork-heading" className="sub-card">
            <h2 id="studio-artwork-heading" className="section-label mb-3.5">
              03 · Cover Artwork
            </h2>
            <div
              onDragEnter={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              data-drag-over={dragOver || undefined}
              className="flex flex-col items-start gap-4 rounded-[18px] border-[1.5px] border-dashed border-forest/20 bg-field p-3.5 transition-colors data-drag-over:border-forest data-drag-over:bg-lime/16 sm:flex-row sm:items-center"
            >
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-forest/11 bg-stone">
                {artwork && !artworkBroken ? (
                  // Covers come from uploads and any web address, so next/image does not fit here.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={artwork}
                    alt="Cover preview"
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenArtwork(artwork)}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex flex-col items-center gap-1 text-[10px] font-bold tracking-[0.08em] text-forest-muted uppercase">
                    <ImageIcon aria-hidden="true" className="size-[22px]" strokeWidth={1.8} />
                    {artworkBroken ? "No image" : "Cover"}
                  </span>
                )}
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col gap-2.5">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => {
                    void applyCoverFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => fileInput.current?.click()} className="btn-pill btn-pill-dark">
                    Upload Image
                  </button>
                  <button type="button" onClick={applyYouTubeCover} className="btn-pill">
                    Use YouTube Cover
                  </button>
                </div>
                <div>
                  <label htmlFor={FIELD_IDS.artwork} className="sr-only">
                    Cover image address
                  </label>
                  <input
                    id={FIELD_IDS.artwork}
                    className="input-ctrl"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder={
                      artwork.startsWith("data:") ? "Uploaded image in use" : "Or paste cover image URL (https://...)"
                    }
                    value={artworkInput}
                    onChange={(event) => {
                      const value = event.target.value;
                      setArtworkInput(value);
                      setArtwork(normalizeUrl(value));
                      clearError("artwork");
                    }}
                    {...invalidProps("artwork")}
                  />
                  {fieldError("artwork")}
                  {artworkBroken && !errors.artwork ? (
                    <p className="mt-1.5 text-xs font-semibold text-[#a33a2b]">
                      This image couldn&apos;t be loaded. Check the address.
                    </p>
                  ) : null}
                </div>
                <p className="text-xs font-medium text-forest-muted">Or drop an image file here.</p>
              </div>
            </div>
          </section>

          {/* 04 · Video */}
          <section aria-labelledby="studio-video-heading" className="sub-card">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 id="studio-video-heading" className="section-label">
                04 · Video / Trailer Link
              </h2>
              <span aria-live="polite">
                {youtubeId ? (
                  <span className="inline-flex items-center gap-[5px] rounded-full bg-lime px-2.5 py-1 text-[11px] font-extrabold">
                    <Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={3} />
                    Valid YouTube ID
                  </span>
                ) : null}
              </span>
            </div>
            <label className="field-label" htmlFor={FIELD_IDS.youtube}>
              YouTube URL or Video ID
            </label>
            <input
              id={FIELD_IDS.youtube}
              className="input-ctrl"
              type="text"
              inputMode="url"
              autoComplete="off"
              placeholder="https://youtube.com/watch?v=... or youtu.be/..."
              value={youtubeInput}
              onChange={(event) => {
                setYoutubeInput(event.target.value);
                clearError("youtube");
              }}
              {...invalidProps("youtube")}
            />
            {fieldError("youtube")}
          </section>

          {/* 05 · Credits */}
          <section aria-labelledby="studio-credits-heading" className="sub-card">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 id="studio-credits-heading" className="section-label">
                05 · Production Credits
              </h2>
              <button ref={addCreditButton} type="button" onClick={addCredit} className="btn-pill">
                <Plus aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
                Add Credit
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {credits.map((credit, index) => (
                <li key={credit.id} className="flex items-center gap-2">
                  <input
                    id={`credit-role-${credit.id}`}
                    className="input-ctrl w-2/5 min-w-0"
                    type="text"
                    maxLength={80}
                    autoComplete="off"
                    aria-label={`Credit ${index + 1} role`}
                    placeholder="Role (e.g. Director)"
                    value={credit.role}
                    onChange={(event) => updateCredit(credit.id, "role", event.target.value)}
                  />
                  <input
                    className="input-ctrl min-w-0 flex-1"
                    type="text"
                    maxLength={120}
                    autoComplete="off"
                    aria-label={`Credit ${index + 1} name`}
                    placeholder="Name or Studio"
                    value={credit.name}
                    onChange={(event) => updateCredit(credit.id, "name", event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeCredit(credit.id)}
                    aria-label={`Remove credit ${index + 1}`}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-forest/11 bg-field text-lg leading-none text-forest-muted transition-colors hover:bg-forest hover:text-white"
                  >
                    <X aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs font-medium text-forest-muted">Rows without both a role and a name are left out.</p>
          </section>

          {/* 06 · Links */}
          <section aria-labelledby="studio-links-heading" className="sub-card">
            <h2 id="studio-links-heading" className="section-label mb-3.5">
              06 · Streaming &amp; Social Links
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {PLATFORMS.map(({ key, label }) => (
                <div key={key} className={key === "website" ? "sm:col-span-2" : undefined}>
                  <label className="field-label" htmlFor={FIELD_IDS[`link-${key}`]}>
                    {label}
                  </label>
                  <input
                    id={FIELD_IDS[`link-${key}`]}
                    className="input-ctrl"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder={LINK_PLACEHOLDERS[key]}
                    value={links[key]}
                    onChange={(event) => {
                      setLinks((current) => ({ ...current, [key]: event.target.value }));
                      clearError(`link-${key}`);
                    }}
                    {...invalidProps(`link-${key}`)}
                  />
                  {fieldError(`link-${key}`)}
                </div>
              ))}
            </div>
          </section>

          {/* Publish */}
          <div className="flex flex-col gap-2.5 pt-1.5">
            <p className="flex items-center justify-between gap-2.5 rounded-[14px] border border-forest/11 bg-white/72 px-4 py-2.5 text-[12.5px]">
              <span className="section-label shrink-0">Your Link</span>
              <span className="truncate font-mono font-semibold">
                {host}/r/{slug}
              </span>
            </p>
            <button type="submit" className="btn-primary">
              Publish &amp; Get URL
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
            </button>
          </div>
        </form>
      </main>

      <PublishDialog published={published} onClose={() => setPublished(null)} />
      {published ? null : toast.element}
    </div>
  );
}

/** The inputs carry `required`, which screen readers announce; the star is visual. */
function Required() {
  return (
    <span aria-hidden="true" className="text-[#4f6e14]">
      *
    </span>
  );
}
