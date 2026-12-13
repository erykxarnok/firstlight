import {
  COVER_PRESETS,
  FORMAT_PLATFORMS,
  type CoverPreset,
  type PlatformKey,
  type Release,
  type ReleaseType,
} from "@/content/types";
import { studioSamples } from "@/content/studio-sample";
import { normalizeUrl, parseVideo, releaseSlug, sanitizeRelease, youtubeThumbnail } from "./release";

/**
 * What the Studio edits: one draft per format, so switching between Song and
 * Short Film keeps both. Drafts are plain data, saved in this browser as they change.
 */

export type VideoLabel = "Watch Full Film" | "Official Trailer";
export const VIDEO_LABELS: readonly VideoLabel[] = ["Watch Full Film", "Official Trailer"];

export type CoverChoice =
  | { kind: "none" }
  | { kind: "image"; src: string; source: "upload" | "url" | "video" }
  | { kind: "generated"; preset: CoverPreset; seed: number };

export interface CreditRow {
  id: number;
  role: string;
  name: string;
}

export interface TrackRow {
  id: number;
  title: string;
  duration: string;
}

export interface Draft {
  title: string;
  /** Artist (song) or director (film). */
  creator: string;
  /** Release type (Single, EP…) or film type (Short Film, Documentary…). */
  kind: string;
  /** Song: release date. Film: release year. */
  date: string;
  runtime: string;
  /** Song: liner note. Film: logline. */
  description: string;
  genres: string[];
  detailsOpen: boolean;
  highlight: string;
  tracks: TrackRow[];
  duration: string;
  label: string;
  note: string;
  laurels: string[];
  aspectRatio: string;
  language: string;
  studio: string;
  pipeline: string;
  /** Film covers only; a song's cover is always square. */
  framing: "poster" | "still";
  videoLabel: VideoLabel;
  cover: CoverChoice;
  /** The cover address field, as typed. */
  coverInput: string;
  /** The video field, as typed. */
  video: string;
  slug: string;
  slugEdited: boolean;
  credits: CreditRow[];
  links: Partial<Record<PlatformKey, string>>;
  /** Filled from the sample, untouched: the page shows Sample and Demo tags. */
  sample: boolean;
  videoNote: string;
}

export interface StudioState {
  format: ReleaseType;
  drafts: Record<ReleaseType, Draft>;
}

export const FORMAT_CONFIG = {
  music: {
    name: "Song",
    kinds: ["Single", "EP", "Album", "Live", "Remix"],
    genres: ["Indie", "Electronic", "Hip-Hop", "Ambient", "R&B", "Lo-Fi", "Synthwave", "Acoustic"],
    roles: ["Vocals", "Producer", "Mixing", "Mastering", "Songwriter", "Visuals", "AI Tools"],
    starterRoles: ["Artist", "Producer"],
  },
  film: {
    name: "Short Film",
    kinds: ["Short Film", "Music Video", "Documentary", "Animation", "AI Film"],
    genres: ["Drama", "Sci-Fi", "Noir", "Thriller", "Experimental", "Documentary", "Animation"],
    roles: ["Writer", "Cinematography", "Editor", "Sound & Score", "Lead Cast", "VFX / AI", "Colorist"],
    starterRoles: ["Director", "Cinematography"],
  },
} as const;

export const ASPECT_RATIOS = ["2.39:1", "1.85:1", "16:9", "4:3"] as const;
export const MAX_GENRES = 3;

export const LINK_PLACEHOLDERS: Record<PlatformKey, string> = {
  spotify: "https://open.spotify.com/...",
  apple: "https://music.apple.com/...",
  ytmusic: "https://music.youtube.com/...",
  youtube: "https://youtube.com/...",
  soundcloud: "https://soundcloud.com/...",
  vimeo: "https://vimeo.com/...",
  letterboxd: "https://letterboxd.com/film/...",
  imdb: "https://imdb.com/title/...",
  instagram: "https://instagram.com/...",
  website: "https://...",
};

// Row ids only need to be unique within this page. The starter rows have fixed
// ids, so the server and the browser render the same blank form.
let lastRowId = 100;
export const newRowId = () => ++lastRowId;

export function createDraft(format: ReleaseType): Draft {
  const config = FORMAT_CONFIG[format];
  return {
    title: "",
    creator: "",
    kind: config.kinds[0],
    date: "",
    runtime: "",
    description: "",
    genres: [],
    detailsOpen: false,
    highlight: "",
    tracks: [],
    duration: "",
    label: "",
    note: "",
    laurels: [],
    aspectRatio: ASPECT_RATIOS[0],
    language: "",
    studio: "",
    pipeline: "",
    framing: "poster",
    videoLabel: VIDEO_LABELS[0],
    cover: { kind: "none" },
    coverInput: "",
    video: "",
    slug: "",
    slugEdited: false,
    credits: config.starterRoles.map((role, index) => ({ id: index + 1, role, name: "" })),
    links: {},
    sample: false,
    videoNote: "",
  };
}

/** The format's sample release, ready to edit. */
export function sampleDraft(format: ReleaseType): Draft {
  const sample = studioSamples[format];
  return {
    ...createDraft(format),
    ...sample,
    genres: [...sample.genres],
    laurels: [...sample.laurels],
    links: { ...sample.links },
    detailsOpen: true,
    coverInput: sample.cover.kind === "image" ? sample.cover.src : "",
    credits: sample.credits.map((credit) => ({ id: newRowId(), ...credit })),
    tracks: sample.tracks.map((track) => ({ id: newRowId(), ...track })),
    sample: true,
  };
}

export const createStudio = (format: ReleaseType = "music"): StudioState => ({
  format,
  drafts: { music: createDraft("music"), film: createDraft("film") },
});

/** Whether anything has been typed or chosen, beyond the starter rows. */
export function draftHasContent(draft: Draft) {
  return Boolean(
    draft.title.trim() ||
      draft.creator.trim() ||
      draft.date.trim() ||
      draft.description.trim() ||
      draft.genres.length ||
      draft.highlight.trim() ||
      draft.tracks.some((track) => track.title.trim()) ||
      draft.note.trim() ||
      draft.laurels.length ||
      draft.cover.kind !== "none" ||
      draft.coverInput.trim() ||
      draft.video.trim() ||
      draft.credits.some((credit) => credit.name.trim()) ||
      Object.values(draft.links).some((link) => link?.trim()),
  );
}

/** How many of the optional-details groups have something in them. */
export function filledDetails(format: ReleaseType, draft: Draft) {
  const groups =
    format === "music"
      ? [draft.highlight, draft.tracks.some((t) => t.title.trim()), draft.duration || draft.label]
      : [draft.note, draft.laurels.length, draft.language || draft.studio || draft.pipeline];
  return groups.filter((group) => (typeof group === "string" ? group.trim() : group)).length;
}

/** The cover the release will show: the chosen one, else the video's thumbnail. */
export function effectiveCover(draft: Draft): CoverChoice {
  if (draft.cover.kind !== "none") return draft.cover;
  const video = parseVideo(draft.video);
  return video?.provider === "youtube"
    ? { kind: "image", src: youtubeThumbnail(video.id), source: "video" }
    : { kind: "none" };
}

export function draftSlug(draft: Draft) {
  return releaseSlug(draft.slugEdited && draft.slug.trim() ? draft.slug : draft.title);
}

/** The release a draft publishes, checked the same way as one read from a link. */
export function draftToRelease(state: StudioState): Release | null {
  const { format } = state;
  const draft = state.drafts[format];
  const cover = effectiveCover(draft);
  const video = parseVideo(draft.video);
  const music = format === "music";
  const links = Object.fromEntries(
    FORMAT_PLATFORMS[format].map((key) => [key, normalizeUrl(draft.links[key] ?? "")]),
  );

  return sanitizeRelease({
    slug: draftSlug(draft),
    type: format,
    title: draft.title,
    artist: draft.creator,
    releaseDate: draft.date,
    description: draft.description,
    artworkUrl: cover.kind === "image" ? cover.src : "",
    cover: cover.kind === "generated" ? { preset: cover.preset, seed: cover.seed } : undefined,
    framing: music ? "square" : draft.framing,
    youtubeId: video?.provider === "youtube" ? video.id : "",
    vimeoId: video?.provider === "vimeo" ? video.id : "",
    videoLabel: music ? undefined : draft.videoLabel,
    credits: draft.credits.map(({ role, name }) => ({ role, name })),
    links,
    sample: draft.sample,
    videoNote: draft.sample ? draft.videoNote : "",
    theme: "light",
    kind: draft.kind,
    genres: draft.genres,
    highlight: music ? draft.highlight : "",
    tracks: music ? draft.tracks.map(({ title, duration }) => ({ title, duration })) : [],
    duration: music ? draft.duration : "",
    label: music ? draft.label : "",
    runtime: music ? "" : draft.runtime,
    note: music ? "" : draft.note,
    laurels: music ? [] : draft.laurels,
    specs: music
      ? undefined
      : { aspectRatio: draft.aspectRatio, language: draft.language, studio: draft.studio, pipeline: draft.pipeline },
  });
}

// ------------------------------------------------------------------ saved drafts

const str = (value: unknown, fallback: string, max = 2000) =>
  typeof value === "string" ? value.slice(0, max) : fallback;
const strList = (value: unknown, count: number) =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, count) : [];

function restoreCover(value: unknown): CoverChoice {
  const raw = (value ?? {}) as Record<string, unknown>;
  if (raw.kind === "generated" && COVER_PRESETS.includes(raw.preset as CoverPreset)) {
    const seed = Number(raw.seed);
    return { kind: "generated", preset: raw.preset as CoverPreset, seed: Number.isInteger(seed) && seed > 0 ? seed : 1 };
  }
  if (raw.kind === "image" && typeof raw.src === "string" && raw.src) {
    const source = raw.source === "upload" || raw.source === "video" ? raw.source : "url";
    const safe = source === "upload" ? /^data:image\//.test(raw.src) : Boolean(normalizeUrl(raw.src));
    if (safe) return { kind: "image", src: raw.src, source };
  }
  return { kind: "none" };
}

function restoreRows<T extends { id: number }>(value: unknown, count: number, make: (raw: Record<string, unknown>) => Omit<T, "id">) {
  if (!Array.isArray(value)) return null;
  return value.slice(0, count).map((item) => {
    const raw = (item ?? {}) as Record<string, unknown>;
    const id = Number.isInteger(raw.id) ? (raw.id as number) : newRowId();
    lastRowId = Math.max(lastRowId, id);
    return { id, ...make(raw) } as T;
  });
}

function restoreDraft(value: unknown, format: ReleaseType): Draft {
  const base = createDraft(format);
  if (!value || typeof value !== "object") return base;
  const raw = value as Record<string, unknown>;
  const linksIn = (raw.links && typeof raw.links === "object" ? raw.links : {}) as Record<string, unknown>;
  const links: Draft["links"] = {};
  for (const key of FORMAT_PLATFORMS[format]) {
    if (typeof linksIn[key] === "string") links[key] = (linksIn[key] as string).slice(0, 2000);
  }

  return {
    ...base,
    title: str(raw.title, "", 120),
    creator: str(raw.creator, "", 120),
    kind: str(raw.kind, base.kind, 40),
    date: str(raw.date, "", 60),
    runtime: str(raw.runtime, "", 20),
    description: str(raw.description, "", 1200),
    genres: strList(raw.genres, MAX_GENRES),
    detailsOpen: raw.detailsOpen === true,
    highlight: str(raw.highlight, "", 160),
    tracks:
      restoreRows<TrackRow>(raw.tracks, 30, (t) => ({ title: str(t.title, "", 120), duration: str(t.duration, "", 12) })) ??
      base.tracks,
    duration: str(raw.duration, "", 12),
    label: str(raw.label, "", 80),
    note: str(raw.note, "", 360),
    laurels: strList(raw.laurels, 8),
    aspectRatio: str(raw.aspectRatio, base.aspectRatio, 12),
    language: str(raw.language, "", 60),
    studio: str(raw.studio, "", 80),
    pipeline: str(raw.pipeline, "", 120),
    framing: raw.framing === "still" ? "still" : "poster",
    videoLabel: VIDEO_LABELS.find((label) => label === raw.videoLabel) ?? base.videoLabel,
    cover: restoreCover(raw.cover),
    coverInput: str(raw.coverInput, ""),
    video: str(raw.video, ""),
    slug: str(raw.slug, "", 80),
    slugEdited: raw.slugEdited === true,
    credits:
      restoreRows<CreditRow>(raw.credits, 40, (c) => ({ role: str(c.role, "", 80), name: str(c.name, "", 120) })) ??
      base.credits,
    links,
    sample: raw.sample === true,
    videoNote: str(raw.videoNote, "", 200),
  };
}

/** A saved Studio, checked field by field: storage is never trusted blindly. */
export function restoreStudio(value: unknown): StudioState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const drafts = (raw.drafts && typeof raw.drafts === "object" ? raw.drafts : {}) as Record<string, unknown>;
  return {
    format: raw.format === "film" ? "film" : "music",
    drafts: { music: restoreDraft(drafts.music, "music"), film: restoreDraft(drafts.film, "film") },
  };
}

/** The release a draft would publish, with stand-in words for a blank title or name: for previews. */
export function previewRelease(state: StudioState): Release | null {
  const music = state.format === "music";
  const draft = state.drafts[state.format];
  const filled: Draft = {
    ...draft,
    title: draft.title.trim() || (music ? "Untitled Song" : "Untitled Film"),
    creator: draft.creator.trim() || (music ? "Artist" : "Director"),
  };
  return draftToRelease({ ...state, drafts: { ...state.drafts, [state.format]: filled } });
}
