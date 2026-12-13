/**
 * "Start from a link": reads what a music or film service publicly shares
 * about a link (its oEmbed answer, Apple's iTunes lookup, or a page's Open
 * Graph tags) and returns it as plain, length-capped fields.
 *
 * Only the services below are ever contacted, at fixed addresses, so the
 * lookup can't be pointed at anything else. Nothing is made up: a field the
 * service doesn't share is left out, and the person fills it in.
 */
import type { PlatformKey } from "@/content/types";
import { identify } from "./link-identify";

export { identify };

export type LookupSource =
  | "YouTube"
  | "YouTube Music"
  | "Vimeo"
  | "Spotify"
  | "Apple Music"
  | "SoundCloud"
  | "IMDb"
  | "Letterboxd";

export interface LookupTrack {
  title: string;
  duration: string;
}

export interface LookupResult {
  source: LookupSource;
  /** The format this link belongs to, when the service makes it clear. */
  format: "music" | "film" | null;
  /** Where the link itself goes in the Studio. */
  slot: { kind: "video" } | { kind: "link"; key: PlatformKey };
  url: string;
  title?: string;
  creator?: string;
  /** For YouTube, the channel; the Studio decides whether it is the artist. */
  channel?: string;
  cover?: string;
  /** ISO date (yyyy-mm-dd) or a year. */
  date?: string;
  /** Film length in whole minutes. */
  runtime?: string;
  /** Song length, m:ss. */
  duration?: string;
  description?: string;
  genres?: string[];
  kind?: string;
  tracks?: LookupTrack[];
  trailer?: boolean;
}

export class LookupError extends Error {
  constructor(
    message: string,
    readonly status = 422,
  ) {
    super(message);
  }
}

// ------------------------------------------------------------------ small helpers

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(value: string) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 31 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    return NAMED[code.toLowerCase()] ?? whole;
  });
}

/** One line of plain text, at most `max` characters. */
export function clean(value: unknown, max: number) {
  if (typeof value !== "string") return undefined;
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return undefined;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Only https images, so a cover never loads over plain http. */
export function cleanImage(value: unknown) {
  if (typeof value !== "string" || value.length > 1000) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export function minutesFromSeconds(seconds: unknown) {
  const n = Number(seconds);
  return Number.isFinite(n) && n > 0 ? String(Math.max(1, Math.round(n / 60))) : undefined;
}

export function clockFromMillis(millis: unknown) {
  const n = Number(millis);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const total = Math.round(n / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/** "2024-03-08T12:00:00Z" → "2024-03-08"; anything else → undefined. */
export function isoDay(value: unknown) {
  if (typeof value !== "string") return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : undefined;
}

/** Open Graph and other <meta> tags of a page, by property or name. */
export function readMeta(html: string) {
  const meta = new Map<string, string>();
  const head = html.slice(0, 400_000);
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs = new Map<string, string>();
    for (const [, name, , dq, sq, bare] of tag.matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      attrs.set(name!.toLowerCase(), decodeEntities(dq ?? sq ?? bare ?? ""));
    }
    const key = (attrs.get("property") ?? attrs.get("name") ?? attrs.get("itemprop"))?.toLowerCase();
    const content = attrs.get("content");
    if (key && content !== undefined && !meta.has(key)) meta.set(key, content);
  }
  return meta;
}

// ------------------------------------------------------------------ parsers (no network)

type Json = Record<string, unknown>;

export function fromYouTube(service: { source: "YouTube" | "YouTube Music"; id: string }, data: Json): LookupResult {
  const music = service.source === "YouTube Music";
  const rawTitle = clean(data.title, 200);
  const channel = clean(data.author_name, 120)?.replace(/\s+-\s+Topic$/i, "");
  return {
    source: service.source,
    format: music ? "music" : null,
    slot: music ? { kind: "link", key: "ytmusic" } : { kind: "video" },
    url: music ? `https://music.youtube.com/watch?v=${service.id}` : `https://www.youtube.com/watch?v=${service.id}`,
    title: rawTitle,
    channel,
    cover: `https://i.ytimg.com/vi/${service.id}/hqdefault.jpg`,
    trailer: rawTitle ? /\btrailer\b/i.test(rawTitle) : undefined,
  };
}

export function fromVimeo(id: string, data: Json): LookupResult {
  const title = clean(data.title, 200);
  return {
    source: "Vimeo",
    format: null,
    slot: { kind: "video" },
    url: `https://vimeo.com/${id}`,
    title,
    creator: clean(data.author_name, 120),
    cover: cleanImage(data.thumbnail_url),
    date: isoDay(data.upload_date),
    runtime: minutesFromSeconds(data.duration),
    description: clean(data.description, 400),
    trailer: title ? /\btrailer\b/i.test(title) : undefined,
  };
}

/** Spotify's oEmbed gives the title and art; the page's tags add the artist and year. */
export function fromSpotify(service: { type: "track" | "album"; id: string }, data: Json, meta?: Map<string, string>): LookupResult {
  const result: LookupResult = {
    source: "Spotify",
    format: "music",
    slot: { kind: "link", key: "spotify" },
    url: `https://open.spotify.com/${service.type}/${service.id}`,
    title: clean(data.title, 120) ?? clean(meta?.get("og:title"), 120),
    cover: cleanImage(data.thumbnail_url) ?? cleanImage(meta?.get("og:image")),
  };
  // og:description reads like "Artist · Song · 2024" or "Artist · Album · 2024 · 12 songs".
  const parts = meta?.get("og:description")?.split(" · ").map((part) => part.trim()) ?? [];
  const artist = clean(meta?.get("music:musician_description"), 120) ?? (parts.length >= 3 ? clean(parts[0], 120) : undefined);
  if (artist) result.creator = artist;
  const kindPart = parts.find((part) => /^(single|ep|album|song|compilation)$/i.test(part));
  if (kindPart && /^(single|ep|album)$/i.test(kindPart)) {
    result.kind = kindPart.toLowerCase() === "ep" ? "EP" : kindPart[0]!.toUpperCase() + kindPart.slice(1).toLowerCase();
  } else if (service.type === "track") {
    result.kind = "Single";
  }
  const date = isoDay(meta?.get("music:release_date")) ?? parts.find((part) => /^\d{4}$/.test(part));
  if (date) result.date = date;
  const seconds = Number(meta?.get("music:duration"));
  if (service.type === "track" && Number.isFinite(seconds) && seconds > 0) result.duration = clockFromMillis(seconds * 1000);
  return result;
}

const appleKind = (collection: string | undefined, trackCount: unknown) => {
  if (!collection) return undefined;
  if (/\s-\s(Single)$/i.test(collection)) return "Single";
  if (/\s-\s(EP)$/i.test(collection)) return "EP";
  const count = Number(trackCount);
  return Number.isFinite(count) && count > 0 ? (count <= 3 ? "Single" : count <= 6 ? "EP" : "Album") : undefined;
};

const stripAppleSuffix = (name: string | undefined) => name?.replace(/\s-\s(Single|EP)$/i, "");

/** Apple's iTunes lookup: a song, or an album and its songs. */
export function fromApple(service: { country: string; songId?: string; albumId?: string }, data: Json): LookupResult {
  const rows = Array.isArray(data.results) ? (data.results as Json[]) : [];
  const song = rows.find((row) => row.wrapperType === "track" && (!service.songId || String(row.trackId) === service.songId));
  const album = rows.find((row) => row.wrapperType === "collection");
  const one = service.songId ? song : album;
  if (!one) throw new LookupError("Apple Music didn’t share details for that link.", 404);

  const art = cleanImage(one.artworkUrl100);
  const result: LookupResult = {
    source: "Apple Music",
    format: "music",
    slot: { kind: "link", key: "apple" },
    url:
      cleanImage(service.songId ? (one.trackViewUrl ?? one.collectionViewUrl) : one.collectionViewUrl)?.replace(/[?&]uo=\d+$/, "") ??
      `https://music.apple.com/${service.country}/album/${service.albumId}`,
    title: clean(service.songId ? one.trackName : stripAppleSuffix(one.collectionName as string | undefined), 120),
    creator: clean(one.artistName, 120),
    cover: art?.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i, "/600x600bb.$1"),
    date: isoDay(one.releaseDate),
    genres: clean(one.primaryGenreName, 24) ? [clean(one.primaryGenreName, 24)!] : undefined,
  };
  if (service.songId) {
    result.duration = clockFromMillis(one.trackTimeMillis);
    result.kind = appleKind(one.collectionName as string | undefined, one.trackCount);
  } else {
    result.kind = appleKind(one.collectionName as string | undefined, one.trackCount);
    const tracks = rows
      .filter((row) => row.wrapperType === "track" && row.kind === "song")
      .sort((a, b) => Number(a.discNumber ?? 1) - Number(b.discNumber ?? 1) || Number(a.trackNumber ?? 0) - Number(b.trackNumber ?? 0))
      .slice(0, 30)
      .map((row) => ({ title: clean(row.trackName, 120) ?? "", duration: clockFromMillis(row.trackTimeMillis) ?? "" }))
      .filter((track) => track.title);
    if (tracks.length) result.tracks = tracks;
  }
  return result;
}

/** SoundCloud's oEmbed titles read "Track by Artist". */
export function fromSoundCloud(path: string, data: Json): LookupResult {
  const creator = clean(data.author_name, 120);
  let title = clean(data.title, 200);
  if (title && creator && title.endsWith(` by ${creator}`)) title = title.slice(0, -` by ${creator}`.length).trim();
  return {
    source: "SoundCloud",
    format: "music",
    slot: { kind: "link", key: "soundcloud" },
    url: `https://soundcloud.com/${path}`,
    title: title ? clean(title, 120) : undefined,
    creator,
    cover: cleanImage(data.thumbnail_url),
    description: clean(data.description, 220),
  };
}

/** IMDb's tags: og:title "Title (2023) ⭐ 7.1 | Short, Drama", plus JSON-LD. */
export function fromImdb(id: string, meta: Map<string, string>, html: string): LookupResult {
  const result: LookupResult = {
    source: "IMDb",
    format: "film",
    slot: { kind: "link", key: "imdb" },
    url: `https://www.imdb.com/title/${id}/`,
    cover: cleanImage(meta.get("og:image")),
  };
  const ogTitle = meta.get("og:title") ?? "";
  const titleMatch = /^(.*?)\s*\((?:[^)]*?\s)?(\d{4})(?:[–-]\d{0,4})?\)/.exec(ogTitle);
  result.title = clean(titleMatch ? titleMatch[1] : ogTitle.split(" | ")[0]?.replace(/\s*⭐.*$/, ""), 120);
  if (titleMatch) result.date = titleMatch[2];
  const ld = readJsonLd(html);
  if (ld) {
    const directors = (Array.isArray(ld.director) ? ld.director : ld.director ? [ld.director] : []) as Json[];
    const names = directors.map((d) => clean(d?.name, 60)).filter(Boolean);
    if (names.length) result.creator = clean(names.slice(0, 2).join(" & "), 120);
    result.description = clean(ld.description, 400) ?? clean(meta.get("og:description"), 400);
    const genres = (Array.isArray(ld.genre) ? ld.genre : typeof ld.genre === "string" ? [ld.genre] : [])
      .map((g) => clean(g, 24))
      .filter((g): g is string => Boolean(g));
    if (genres.length) result.genres = genres.slice(0, 3);
    const minutes = isoDurationMinutes(ld.duration);
    if (minutes) result.runtime = minutes;
    if (!result.date) result.date = isoDay(ld.datePublished)?.slice(0, 4);
    if (!result.cover) result.cover = cleanImage(ld.image);
  } else {
    result.description = clean(meta.get("og:description"), 400);
  }
  return result;
}

/** Letterboxd's tags: og:title "Title (2023)", twitter:data1 = the director. */
export function fromLetterboxd(path: string, meta: Map<string, string>, html: string): LookupResult {
  const ogTitle = meta.get("og:title") ?? "";
  const titleMatch = /^(.*?)\s*\((\d{4})\)\s*$/.exec(ogTitle);
  const result: LookupResult = {
    source: "Letterboxd",
    format: "film",
    slot: { kind: "link", key: "letterboxd" },
    url: `https://letterboxd.com/${path}/`,
    title: clean(titleMatch ? titleMatch[1] : ogTitle, 120),
    date: titleMatch?.[2],
    description: clean(meta.get("og:description"), 400),
    cover: cleanImage(meta.get("og:image")),
  };
  if ((meta.get("twitter:label1") ?? "").toLowerCase().startsWith("directed")) {
    result.creator = clean(meta.get("twitter:data1"), 120);
  }
  const ld = readJsonLd(html);
  if (ld) {
    const genres = (Array.isArray(ld.genre) ? ld.genre : typeof ld.genre === "string" ? [ld.genre] : [])
      .map((g) => clean(g, 24))
      .filter((g): g is string => Boolean(g));
    if (genres.length) result.genres = genres.slice(0, 3);
    if (!result.creator) {
      const directors = (Array.isArray(ld.director) ? ld.director : ld.director ? [ld.director] : []) as Json[];
      const names = directors.map((d) => clean(d?.name, 60)).filter(Boolean);
      if (names.length) result.creator = clean(names.slice(0, 2).join(" & "), 120);
    }
    if (!result.cover) result.cover = cleanImage(ld.image);
  }
  const runtime = /(\d{1,3})&nbsp;mins/.exec(html)?.[1] ?? /(\d{1,3})\s+mins\b/.exec(html)?.[1];
  if (runtime && Number(runtime) > 0) result.runtime = String(Number(runtime));
  return result;
}

function isoDurationMinutes(value: unknown) {
  if (typeof value !== "string") return undefined;
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?/.exec(value);
  if (!match || (!match[1] && !match[2])) return undefined;
  return String(Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0));
}

/** The first schema.org Movie (or similar) block of a page. */
function readJsonLd(html: string): Json | null {
  for (const [, body] of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const value = JSON.parse(body!.replace(/\/\*[\s\S]*?\*\//g, "")) as unknown;
      const list = (Array.isArray(value) ? value : [value]) as Json[];
      const found = list.find((item) => item && typeof item === "object" && /Movie|VideoObject|CreativeWork|TVSeries/.test(String(item["@type"])));
      if (found) return found;
    } catch {
      // A broken block is skipped.
    }
  }
  return null;
}

// ------------------------------------------------------------------ fetching

const TIMEOUT_MS = 7000;
const MAX_BYTES = 1_500_000;
/** An honest name; nothing here pretends to be a browser. */
const USER_AGENT = "FirstlightLinkLookup/1.0 (+release page studio)";

const ALLOWED_FETCH_HOSTS = new Set([
  "www.youtube.com",
  "vimeo.com",
  "open.spotify.com",
  "itunes.apple.com",
  "soundcloud.com",
  "www.imdb.com",
  "m.imdb.com",
  "letterboxd.com",
]);

/** GETs one of the fixed addresses above; follows at most three redirects, each re-checked. */
async function get(address: string, accept: string): Promise<string> {
  let url = new URL(address);
  for (let hop = 0; hop < 4; hop++) {
    if (url.protocol !== "https:" || !ALLOWED_FETCH_HOSTS.has(url.hostname)) {
      throw new LookupError("That link went somewhere we don’t read.", 422);
    }
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { accept, "accept-language": "en", "user-agent": USER_AGENT },
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
    } catch (error) {
      throw (error as Error)?.name === "TimeoutError"
        ? new LookupError("The service didn’t answer in time. Try again, or fill the details in yourself.", 504)
        : new LookupError("Couldn’t reach the service just now. Try again, or fill the details in yourself.", 502);
    }
    if (response.status >= 300 && response.status < 400) {
      const next = response.headers.get("location");
      if (!next) break;
      url = new URL(next, url);
      continue;
    }
    if (response.status === 404 || response.status === 410) {
      throw new LookupError("That link wasn’t found. Check it’s public and complete.", 404);
    }
    if (response.status === 401 || response.status === 403) {
      throw new LookupError("That service didn’t share details for this link (it may be private). Fill them in yourself.", 422);
    }
    if (!response.ok) throw new LookupError("The service couldn’t answer just now. Try again later.", 502);
    const length = Number(response.headers.get("content-length"));
    if (Number.isFinite(length) && length > MAX_BYTES) throw new LookupError("That page is too large to read.", 502);
    const reader = response.body?.getReader();
    if (!reader) return "";
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    return new TextDecoder().decode(Buffer.concat(chunks));
  }
  throw new LookupError("That link redirected too many times.", 502);
}

async function getJson(address: string): Promise<Json> {
  const body = await get(address, "application/json");
  try {
    const value = JSON.parse(body) as unknown;
    if (value && typeof value === "object" && !Array.isArray(value)) return value as Json;
  } catch {
    // Falls through to the error below.
  }
  throw new LookupError("The service sent something we couldn’t read.", 502);
}

const oembed = (base: string, url: string) => `${base}${base.includes("?") ? "&" : "?"}url=${encodeURIComponent(url)}`;

/** Looks a pasted link up. Throws LookupError with a message to show the person. */
export async function lookup(input: string): Promise<LookupResult> {
  const result = await lookupService(input);
  // A page that answered without its details (a sign-in or check page, say) fills nothing.
  if (!result.title && !result.creator) {
    throw new LookupError(`${result.source} didn’t share details for that link. Fill them in yourself.`, 422);
  }
  return result;
}

async function lookupService(input: string): Promise<LookupResult> {
  const service = identify(input);
  if (!service) {
    throw new LookupError(
      "Paste a song, album, video or film link from YouTube, YouTube Music, Vimeo, Spotify, Apple Music, SoundCloud, IMDb or Letterboxd.",
      400,
    );
  }
  switch (service.source) {
    case "YouTube":
    case "YouTube Music": {
      const watch = `https://www.youtube.com/watch?v=${service.id}`;
      return fromYouTube(service, await getJson(oembed("https://www.youtube.com/oembed?format=json", watch)));
    }
    case "Vimeo":
      return fromVimeo(service.id, await getJson(oembed("https://vimeo.com/api/oembed.json", `https://vimeo.com/${service.id}`)));
    case "Spotify": {
      const page = `https://open.spotify.com/${service.type}/${service.id}`;
      const data = await getJson(oembed("https://open.spotify.com/oembed", page));
      // The page's tags add the artist and year; without them the oEmbed answer still stands.
      const meta = await get(page, "text/html").then(readMeta, () => undefined);
      return fromSpotify(service, data, meta);
    }
    case "Apple Music": {
      const id = service.albumId ?? service.songId!;
      const songs = service.albumId && !service.songId ? "&entity=song&limit=60" : "";
      const data = await getJson(`https://itunes.apple.com/lookup?id=${id}&country=${service.country}${songs}`);
      if (service.albumId && service.songId) {
        // A song opened from its album: look the song itself up.
        const song = await getJson(`https://itunes.apple.com/lookup?id=${service.songId}&country=${service.country}`);
        return fromApple({ ...service }, { results: [...((song.results as Json[]) ?? []), ...((data.results as Json[]) ?? [])] });
      }
      return fromApple(service, data);
    }
    case "SoundCloud":
      return fromSoundCloud(
        service.path,
        await getJson(oembed("https://soundcloud.com/oembed?format=json", `https://soundcloud.com/${service.path}`)),
      );
    case "IMDb": {
      const html = await get(`https://www.imdb.com/title/${service.id}/`, "text/html");
      return fromImdb(service.id, readMeta(html), html);
    }
    case "Letterboxd": {
      const html = await get(`https://letterboxd.com/${service.path}/`, "text/html");
      return fromLetterboxd(service.path, readMeta(html), html);
    }
  }
}
