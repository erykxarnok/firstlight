/**
 * Shape of a Firstlight release. The sample in `content/release.ts` and every
 * release made in the Studio share it, so one page renders them all.
 */

export type ReleaseType = "music" | "film";

/** Every platform a release page can link to, in the order the page lists them. */
export const PLATFORMS = [
  { key: "spotify", label: "Spotify" },
  { key: "apple", label: "Apple Music" },
  { key: "ytmusic", label: "YouTube Music" },
  { key: "youtube", label: "YouTube" },
  { key: "soundcloud", label: "SoundCloud" },
  { key: "vimeo", label: "Vimeo" },
  { key: "letterboxd", label: "Letterboxd" },
  { key: "imdb", label: "IMDb" },
  { key: "instagram", label: "Instagram" },
  { key: "website", label: "X / Official Site" },
] as const;

export type PlatformKey = (typeof PLATFORMS)[number]["key"];

/** The links the Studio asks for, per format. */
export const FORMAT_PLATFORMS: Record<ReleaseType, readonly PlatformKey[]> = {
  music: ["spotify", "apple", "ytmusic", "soundcloud", "instagram", "website"],
  film: ["youtube", "vimeo", "letterboxd", "imdb", "instagram", "website"],
};

export interface Credit {
  role: string;
  name: string;
}

export interface Track {
  title: string;
  /** Free text, e.g. "3:42". */
  duration: string;
}

/** The Studio's generated covers. A recipe, not an image, so it fits in a link. */
export const COVER_PRESETS = ["eclipse", "noir", "solar", "prism"] as const;
export type CoverPreset = (typeof COVER_PRESETS)[number];

export interface CoverRecipe {
  preset: CoverPreset;
  seed: number;
}

/** How the cover is shaped: a square sleeve, a 2:3 poster or a 16:9 still. */
export type Framing = "square" | "poster" | "still";

export interface FilmSpecs {
  aspectRatio?: string;
  language?: string;
  studio?: string;
  pipeline?: string;
}

export interface Release {
  /** URL segment: /r/<slug>. */
  slug: string;
  type: ReleaseType;
  title: string;
  /** Artist (music) or director (film). */
  artist: string;
  /** Free text: "Out Now", "December 2026", or a film's year. */
  releaseDate: string;
  /** A song's liner note or a film's logline. */
  description: string;
  /** A path inside /public, an https URL, or an uploaded image (data URL). */
  artworkUrl: string;
  artworkAlt?: string;
  /** Optional photo credit shown under the cover. */
  artworkCredit?: { label: string; href: string };
  /** A cover drawn in the browser from a recipe; used when there is no artworkUrl. */
  cover?: CoverRecipe;
  /** Cover shape. Left out: a square sleeve for music, a 16:9 still for film. */
  framing?: Framing;
  /** The 11-character YouTube video ID, or "" for none. */
  youtubeId: string;
  /** A Vimeo video's numeric ID, used when there is no YouTube video. */
  vimeoId?: string;
  /** Accessible name of the video player. Defaults to the title and artist. */
  videoTitle?: string;
  /** Heading over the video, e.g. "Official Trailer". */
  videoLabel?: string;
  credits: Credit[];
  /** Streaming and social links. Leave a platform empty to hide it. */
  links: Partial<Record<PlatformKey, string>>;
  /**
   * Sample content: shows a "Sample" badge, the placeholder-video note and a
   * "Demo" tag on every link.
   */
  sample?: boolean;
  /** Caption under the video, e.g. to flag a placeholder. */
  videoNote?: string;
  /** The page's look: "dark" (Obsidian, the default) or "light" (Alabaster). */
  theme?: "dark" | "light";

  // Optional details --------------------------------------------------------
  /** "Single", "EP"… or "Short Film", "Documentary"… */
  kind?: string;
  /** Up to three genre or tone tags. */
  genres?: string[];
  /** Music: one standout lyric. */
  highlight?: string;
  tracks?: Track[];
  /** Music: total running time, e.g. "12:16". */
  duration?: string;
  label?: string;
  /** Film: running time, e.g. "11" (minutes). */
  runtime?: string;
  /** Film: the director's note. */
  note?: string;
  /** Film: festival selections and awards. */
  laurels?: string[];
  specs?: FilmSpecs;
}
