import { PLATFORMS, type Credit, type PlatformKey, type Release, type ReleaseType } from "@/content/types";
import { sampleRelease } from "@/content/release";

export const SITE_NAME = "FIRSTLIGHT";

export function getTypeLabel(type: ReleaseType) {
  return type === "film" ? "Short Film" : "Music Release";
}

export function getVideoLabel(type: ReleaseType) {
  return type === "film" ? "Official Screening" : "Official Video";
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

function safeImage(value: unknown) {
  const src = text(value, 3_000_000);
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,[a-z\d+/=]+$/i.test(src)) return src;
  if (src.startsWith("/") && !src.startsWith("//")) return src;
  return normalizeUrl(src);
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

  const linksIn = (raw.links && typeof raw.links === "object" ? raw.links : {}) as Record<string, unknown>;
  const links: Partial<Record<PlatformKey, string>> = {};
  for (const { key } of PLATFORMS) {
    const href = normalizeUrl(text(linksIn[key], 2000));
    if (href) links[key] = href;
  }

  const youtubeId = text(raw.youtubeId, 11);

  return {
    slug: slugify(text(raw.slug, 80) || title),
    type: raw.type === "film" ? "film" : "music",
    title,
    artist,
    releaseDate: text(raw.releaseDate, 60),
    description: text(raw.description, 1200),
    artworkUrl: safeImage(raw.artworkUrl),
    youtubeId: YOUTUBE_ID.test(youtubeId) ? youtubeId : "",
    credits,
    links,
    sample: raw.sample === true,
    videoNote: text(raw.videoNote, 200) || undefined,
  };
}

// ------------------------------------------------------------------ links that carry the release

/**
 * Releases made in the Studio have no server to live on, so the shareable link
 * carries the release itself, base64url-encoded in the URL fragment
 * (#r=…). The fragment never reaches a server; the page decodes it in the browser.
 * Uploaded covers are left out: they are too large for a link.
 */
export function encodeRelease(release: Release) {
  const portable = {
    ...release,
    artworkUrl: release.artworkUrl.startsWith("data:") ? "" : release.artworkUrl,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(portable));
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeRelease(encoded: string) {
  try {
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return sanitizeRelease(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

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
  };
  return release.type === "film"
    ? { ...base, "@type": "Movie", director: creator }
    : { ...base, "@type": "MusicRecording", byArtist: creator };
}
