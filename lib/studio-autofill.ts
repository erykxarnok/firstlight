/**
 * Puts what a link lookup found into a Studio draft. Only empty fields are
 * filled, so nothing the person typed is replaced; a sample draft counts as
 * empty. Every field filled is named, so the Studio can say what changed.
 */
import type { ReleaseType } from "@/content/types";
import type { LookupResult } from "./link-lookup";
import { createDraft, FORMAT_CONFIG, MAX_GENRES, newRowId, type Draft } from "./studio-model";

export interface AutofillOutcome {
  draft: Draft;
  /** Names of the fields filled, in form order. */
  filled: string[];
  /** Names of fields the link had a value for but that already held the person's own. */
  kept: string[];
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2024-03-08" → "March 2024"; a bare year stays a year. */
export function monthYear(date: string) {
  const match = /^(\d{4})(?:-(\d{2}))?/.exec(date);
  if (!match) return "";
  const month = match[2] ? MONTHS[Number(match[2]) - 1] : undefined;
  return month ? `${month} ${match[1]}` : match[1]!;
}

/** Cuts at a word, with an ellipsis, to fit a field's limit. */
export function fit(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}

const VIDEO_TAGS =
  /\s*[([](?:[^)\]]*\b(?:official|video|audio|lyrics?|visuali[sz]er|music video|mv|hd|4k|hq|remaster(?:ed)?|live session)\b[^)\]]*)[)\]]/gi;

/** "Artist - Song (Official Video)" → { creator: "Artist", title: "Song" }. */
export function splitMusicTitle(raw: string, channel?: string) {
  const title = raw.replace(VIDEO_TAGS, "").replace(/\s*\|\s*.*$/, "").replace(/\s+/g, " ").trim();
  const dash = /^(.+?)\s+[-–—]\s+(.+)$/.exec(title);
  if (dash) return { creator: dash[1]!.trim(), title: dash[2]!.replace(/^["“](.*)["”]$/, "$1").trim() };
  return { creator: channelName(channel), title: title.replace(/^["“](.*)["”]$/, "$1") };
}

/** A film's YouTube title without the "Official Trailer" and distributor tail. */
export function cleanFilmTitle(raw: string) {
  return (
    raw
      .replace(/\s*[([][^)\]]*\b(?:trailer|teaser|official|hd|4k)\b[^)\]]*[)\]]/gi, "")
      .replace(/\s*[|:–—-]\s*(?:official\s+)?(?:final\s+|teaser\s+|international\s+|first\s+)?(?:trailer|teaser)\b.*$/i, "")
      .replace(/\s+(?:official\s+)?(?:trailer|teaser)(?:\s+#?\d+)?$/i, "")
      .replace(/\s*\|\s*[^|]*$/, "")
      .replace(/\s+/g, " ")
      .trim() || raw.trim()
  );
}

/** "Some ArtistVEVO" → "Some Artist"; "Artist - Topic" is cleaned on the server. */
function channelName(channel?: string) {
  if (!channel) return undefined;
  const vevo = /^(.+?)\s*VEVO$/.exec(channel);
  return vevo ? vevo[1]!.replace(/([a-z])([A-Z])/g, "$1 $2").trim() : channel;
}

/** A service genre as one of the format's tags when it matches one ("Hip-Hop/Rap" → "Hip-Hop"). */
function matchGenre(format: ReleaseType, genre: string) {
  const presets = FORMAT_CONFIG[format].genres;
  const lower = genre.toLowerCase();
  const head = lower.split(/[/,&]/)[0]!.trim();
  return presets.find((p) => p.toLowerCase() === lower || p.toLowerCase() === head) ?? genre.replace(/\s+/g, " ").trim().slice(0, 24);
}

export function applyLookup(current: Draft, result: LookupResult, format: ReleaseType): AutofillOutcome {
  const music = format === "music";
  // The sample is only there to show what a release looks like: a link replaces it.
  const base = current.sample ? createDraft(format) : current;
  const draft: Draft = { ...base, links: { ...base.links }, sample: false };
  const filled: string[] = [];
  const kept: string[] = [];

  const put = (label: string, value: string | undefined, isEmpty: boolean, write: (value: string) => void) => {
    if (!value) return;
    if (isEmpty) {
      write(value);
      filled.push(label);
    } else {
      kept.push(label);
    }
  };

  // Title and creator; YouTube titles often carry the artist, and tags like "(Official Video)".
  let title = result.title;
  let creator = result.creator;
  if (result.source === "YouTube" || result.source === "YouTube Music") {
    if (music && title) {
      const split = splitMusicTitle(title, result.channel);
      title = split.title;
      creator = split.creator;
    } else if (title) {
      // A film's channel is often its distributor, not its director, so it isn't used.
      title = cleanFilmTitle(title);
    }
  }
  put("Title", title?.slice(0, 120), !draft.title.trim(), (v) => (draft.title = v));
  put(music ? "Artist" : "Director", creator?.slice(0, 120), !draft.creator.trim(), (v) => (draft.creator = v));

  const kinds = FORMAT_CONFIG[format].kinds as readonly string[];
  if (result.kind && kinds.includes(result.kind) && draft.kind !== result.kind) {
    draft.kind = result.kind as Draft["kind"];
    filled.push("Type");
  }

  const date = result.date ? (music ? monthYear(result.date) : result.date.slice(0, 4)) : "";
  put(music ? "Release date" : "Year", date || undefined, !draft.date.trim(), (v) => (draft.date = v));
  if (!music) put("Runtime", result.runtime, !draft.runtime.trim(), (v) => (draft.runtime = v));

  put("Description", result.description ? fit(result.description, music ? 220 : 160) : undefined, !draft.description.trim(), (v) => (draft.description = v));

  if (result.genres?.length) {
    const genres = [...new Set(result.genres.map((g) => matchGenre(format, g)).filter(Boolean))].slice(0, MAX_GENRES);
    put("Genre", genres.join(","), draft.genres.length === 0, () => (draft.genres = genres));
  }

  if (music) {
    const noTracks = draft.tracks.every((track) => !track.title.trim());
    if (result.tracks?.length) {
      put(`${result.tracks.length} track${result.tracks.length === 1 ? "" : "s"}`, "tracks", noTracks, () => {
        draft.tracks = result.tracks!.map((track) => ({ id: newRowId(), title: track.title, duration: track.duration.slice(0, 12) }));
        draft.detailsOpen = true;
      });
    }
    put("Duration", result.duration, !draft.duration.trim(), (v) => {
      draft.duration = v;
      draft.detailsOpen = true;
    });
  } else if (result.trailer !== undefined && result.slot.kind === "video" && !draft.video.trim()) {
    draft.videoLabel = result.trailer ? "Official Trailer" : "Watch Full Film";
  }

  put("Cover", result.cover, draft.cover.kind === "none", (src) => {
    draft.cover = { kind: "image", src, source: result.slot.kind === "video" ? "video" : "url" };
    draft.coverInput = src;
  });

  // The link itself, where it belongs.
  if (result.slot.kind === "video") {
    put("Video link", result.url, !draft.video.trim(), (v) => (draft.video = v));
  } else {
    const key = result.slot.key;
    const label = `${result.source} link`;
    put(label, result.url, !draft.links[key]?.trim(), (v) => (draft.links[key] = v));
  }

  return { draft, filled, kept };
}
