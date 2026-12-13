import {
  COVER_PRESETS,
  PLATFORMS,
  type CoverRecipe,
  type Credit,
  type FilmSpecs,
  type Framing,
  type PlatformKey,
  type Release,
  type ReleaseType,
  type Track,
} from "@/content/types";
import { sampleRelease } from "@/content/release";

export const SITE_NAME = "FIRSTLIGHT";

export function getTypeLabel(type: ReleaseType) {
  return type === "film" ? "Short Film" : "Music Release";
}

export function getVideoLabel(release: Pick<Release, "type" | "videoLabel">) {
  return release.videoLabel || (release.type === "film" ? "Watch the Film" : "Music Video");
}

/** The cover's shape; releases made before it could be chosen keep their old look. */
export function getFraming(release: Pick<Release, "type" | "framing">): Framing {
  return release.framing ?? (release.type === "film" ? "still" : "square");
}

/** "SONG · EP · OUT NOW" or "SHORT FILM · 2026 · 11 MIN". */
export function getFormatLine(release: Pick<Release, "type" | "kind" | "releaseDate" | "runtime">) {
  const parts =
    release.type === "film"
      ? [release.kind || "Short Film", release.releaseDate, formatRuntime(release.runtime)]
      : ["Song", release.kind, release.releaseDate];
  return parts.filter(Boolean).join(" · ");
}

/** "11" becomes "11 min"; anything else is kept as typed. */
export function formatRuntime(runtime = "") {
  const value = runtime.trim();
  return /^\d+$/.test(value) ? `${value} min` : value;
}

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  // Set automatically by Vercel at build time.
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercelHost) return new URL(`https://${vercelHost}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

// ------------------------------------------------------------------ slugs

const RESERVED_SLUGS = new Set([sampleRelease.slug]);

export function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 60)
    .replace(/-$/, "");
  return slug || "untitled-release";
}

/** Studio releases never take the sample's address. */
export function releaseSlug(title: string) {
  const slug = slugify(title);
  return RESERVED_SLUGS.has(slug) ? `${slug}-1` : slug;
}

// ------------------------------------------------------------------ YouTube

const YOUTUBE_ID = /^[\w-]{11}$/;

export function extractYouTubeId(input: string) {
  const value = input.trim();
  if (YOUTUBE_ID.test(value)) return value;
  const match =
    value.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/) ??
    value.match(/[?&]v=([\w-]{11})/);
  return match?.[1] ?? "";
}

// ------------------------------------------------------------------ Vimeo

const VIMEO_ID = /^\d{6,12}$/;

export function extractVimeoId(input: string) {
  const match = input.trim().match(/^(?:https?:\/\/)?(?:www\.|player\.)?vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d{6,12})(?:[/?#]|$)/i);
  return match?.[1] ?? "";
}

/** A YouTube or Vimeo link (or a bare YouTube ID), or null for anything else. */
export function parseVideo(input: string): { provider: "youtube" | "vimeo"; id: string } | null {
  const youtube = extractYouTubeId(input);
  if (youtube) return { provider: "youtube", id: youtube };
  const vimeo = extractVimeoId(input);
  return vimeo ? { provider: "vimeo", id: vimeo } : null;
}

/** Vimeo's player, asked not to track the visitor. */
export const vimeoEmbedUrl = (id: string) => `https://player.vimeo.com/video/${id}?dnt=1`;

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/** Privacy-enhanced player; nothing plays until the visitor presses play. */
export const youtubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;

// ------------------------------------------------------------------ links

/** Adds https:// to bare domains and rejects anything that is not a web link. */
export function normalizeUrl(input: string) {
  const value = input.trim();
  if (!value) return "";
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    const web = url.protocol === "https:" || url.protocol === "http:";
    // Some browsers accept spaces in a host name by percent-encoding them; a
    // real address has a dotted host of letters, digits and hyphens.
    const host = /^[a-z\d-]+(\.[a-z\d-]+)+$/i.test(url.hostname) || url.hostname === "localhost";
    return web && host ? url.toString() : "";
  } catch {
    return "";
  }
}

const PLATFORM_HOSTS = [
  "spotify.com",
  "apple.com",
  "youtube.com",
  "soundcloud.com",
  "vimeo.com",
  "letterboxd.com",
  "imdb.com",
  "instagram.com",
  "x.com",
  "twitter.com",
  "example.com",
];

/**
 * A link to a platform's home page rather than to a release on it. Shown with
 * a "Demo link" tag so it is never mistaken for the real thing.
 */
export function isPlaceholderLink(href: string) {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "");
    const onPlatform = PLATFORM_HOSTS.some((p) => host === p || host.endsWith(`.${p}`));
    return onPlatform && (url.pathname === "/" || url.pathname === "") && !url.search;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ untrusted data

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** A short list of non-empty strings, without repeats. */
const textList = (value: unknown, count: number, max: number) =>
  Array.isArray(value)
    ? [...new Set(value.map((item) => text(item, max)).filter(Boolean))].slice(0, count)
    : [];

const optional = <T,>(value: T) =>
  (Array.isArray(value) ? value.length : value) ? value : undefined;

function safeImage(value: unknown) {
  const src = text(value, 3_000_000);
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,[a-z\d+/=]+$/i.test(src)) return src;
  if (src.startsWith("/") && !src.startsWith("//")) return src;
  return normalizeUrl(src);
}

function safeCover(value: unknown): CoverRecipe | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { preset, seed } = value as Record<string, unknown>;
  if (!COVER_PRESETS.includes(preset as CoverRecipe["preset"])) return undefined;
  const number = Number(seed);
  return {
    preset: preset as CoverRecipe["preset"],
    seed: Number.isInteger(number) && number > 0 && number < 1_000_000 ? number : 1,
  };
}

function safeSpecs(value: unknown): FilmSpecs | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const specs: FilmSpecs = {
    aspectRatio: optional(text(raw.aspectRatio, 12)),
    language: optional(text(raw.language, 60)),
    studio: optional(text(raw.studio, 80)),
    pipeline: optional(text(raw.pipeline, 120)),
  };
  return Object.values(specs).some(Boolean) ? specs : undefined;
}

/**
 * Turns anything (a decoded link, a stored record) into a well-formed release.
 * Links and images are limited to web URLs, so a crafted link cannot inject script.
 */
export function sanitizeRelease(input: unknown): Release | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const title = text(raw.title, 120);
  const artist = text(raw.artist, 120);
  if (!title || !artist) return null;

  const credits: Credit[] = Array.isArray(raw.credits)
    ? raw.credits
        .slice(0, 40)
        .map((c) => ({ role: text(c?.role, 80), name: text(c?.name, 120) }))
        .filter((c) => c.role && c.name)
    : [];

  const tracks: Track[] = Array.isArray(raw.tracks)
    ? raw.tracks
        .slice(0, 30)
        .map((t) => ({ title: text(t?.title, 120), duration: text(t?.duration, 12) }))
        .filter((t) => t.title)
    : [];

  const linksIn = (raw.links && typeof raw.links === "object" ? raw.links : {}) as Record<string, unknown>;
  const links: Partial<Record<PlatformKey, string>> = {};
  for (const { key } of PLATFORMS) {
    const href = normalizeUrl(text(linksIn[key], 2000));
    if (href) links[key] = href;
  }

  const youtubeId = text(raw.youtubeId, 11);
  const vimeoId = text(raw.vimeoId, 12);
  const type: ReleaseType = raw.type === "film" ? "film" : "music";
  const framing = (["square", "poster", "still"] as const).find((f) => f === raw.framing);

  return {
    slug: slugify(text(raw.slug, 80) || title),
    type,
    title,
    artist,
    releaseDate: text(raw.releaseDate, 60),
    description: text(raw.description, 1200),
    artworkUrl: safeImage(raw.artworkUrl),
    cover: safeCover(raw.cover),
    framing,
    youtubeId: YOUTUBE_ID.test(youtubeId) ? youtubeId : "",
    vimeoId: VIMEO_ID.test(vimeoId) ? vimeoId : undefined,
    videoLabel: optional(text(raw.videoLabel, 40)),
    credits,
    links,
    sample: raw.sample === true,
    videoNote: optional(text(raw.videoNote, 200)),
    theme: raw.theme === "light" || raw.theme === "dark" ? raw.theme : undefined,
    kind: optional(text(raw.kind, 40)),
    genres: optional(textList(raw.genres, 3, 24)),
    highlight: optional(text(raw.highlight, 160)),
    tracks: optional(tracks),
    duration: optional(text(raw.duration, 12)),
    label: optional(text(raw.label, 80)),
    runtime: optional(text(raw.runtime, 20)),
    note: optional(text(raw.note, 360)),
    laurels: optional(textList(raw.laurels, 8, 80)),
    specs: type === "film" ? safeSpecs(raw.specs) : undefined,
  };
}

// ------------------------------------------------------------------ links that carry the release

/**
 * Releases made in the Studio have no server to live on, so the shareable link
 * carries the release itself in the URL fragment, which never reaches a server:
 * the page decodes it in the browser. New links hold the release as compressed
 * JSON (#z=…); links made before that hold it uncompressed (#r=…), and still
 * open. Uploaded covers are left out: they are too large for a link.
 */
function portable(release: Release) {
  const copy: Record<string, unknown> = {
    ...release,
    artworkUrl: release.artworkUrl.startsWith("data:") ? "" : release.artworkUrl,
  };
  // Empty fields only make the link longer.
  for (const [key, value] of Object.entries(copy)) {
    const empty =
      value === undefined || value === "" || value === false || (Array.isArray(value) && !value.length);
    if (empty) delete copy[key];
  }
  return copy;
}

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (encoded: string) =>
  Uint8Array.from(atob(encoded.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function pipeBytes(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const output = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

/** The uncompressed form (#r=), for browsers without CompressionStream. */
export function encodeRelease(release: Release) {
  return toBase64Url(new TextEncoder().encode(JSON.stringify(portable(release))));
}

export function decodeRelease(encoded: string) {
  try {
    return sanitizeRelease(JSON.parse(new TextDecoder().decode(fromBase64Url(encoded))));
  } catch {
    return null;
  }
}

/** The release page's path, with the release in its fragment. */
export async function releaseLink(release: Release) {
  const path = `/r/${release.slug}`;
  if (typeof CompressionStream !== "function") return `${path}#r=${encodeRelease(release)}`;
  const json = new TextEncoder().encode(JSON.stringify(portable(release)));
  return `${path}#z=${toBase64Url(await pipeBytes(json, new CompressionStream("deflate-raw")))}`;
}

export async function decodeCompressedRelease(encoded: string) {
  try {
    const bytes = await pipeBytes(fromBase64Url(encoded), new DecompressionStream("deflate-raw"));
    return sanitizeRelease(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** The release page's path; with `withData`, the uncompressed release in its fragment. */
export function releasePath(release: Release, withData = true) {
  const path = `/r/${release.slug}`;
  return withData ? `${path}#r=${encodeRelease(release)}` : path;
}

// ------------------------------------------------------------------ this device's releases

const STORAGE_KEY = "firstlight_releases_v1";

export function readStoredReleases(): Release[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.map(sanitizeRelease).filter((r): r is Release => r !== null) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to store it (private mode, quota). */
export function storeRelease(release: Release) {
  try {
    const others = readStoredReleases().filter((r) => r.slug !== release.slug);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([release, ...others].slice(0, 30)));
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ search engines

export function getStructuredData(release: Release, siteUrl: URL) {
  const url = new URL(`/r/${release.slug}`, siteUrl).toString();
  const image = release.artworkUrl ? new URL(release.artworkUrl, siteUrl).toString() : undefined;
  const creator = { "@type": "Person", name: release.artist };
  const base = {
    "@context": "https://schema.org",
    name: release.title,
    description: release.description,
    url,
    image,
    genre: release.genres,
  };
  return release.type === "film"
    ? { ...base, "@type": "Movie", director: creator }
    : { ...base, "@type": "MusicRecording", byArtist: creator };
}

const LISTEN_PLATFORMS = new Set(["spotify", "apple", "ytmusic", "soundcloud"]);
const WATCH_PLATFORMS = new Set(["youtube", "vimeo"]);

/** "Listen on Spotify", "Watch on YouTube", "Visit Instagram": the main button's words for a link. */
export function linkAction(key: string, label: string) {
  if (LISTEN_PLATFORMS.has(key)) return `Listen on ${label}`;
  if (WATCH_PLATFORMS.has(key)) return `Watch on ${label}`;
  return `Visit ${label}`;
}
