/**
 * Shape of a Firstlight release. The sample in `content/release.ts` and every
 * release made in the Studio share it, so one page renders them all.
 */

export type ReleaseType = "music" | "film";

export const PLATFORMS = [
  { key: "spotify", label: "Spotify" },
  { key: "apple", label: "Apple Music" },
  { key: "youtube", label: "YouTube" },
  { key: "instagram", label: "Instagram" },
  { key: "website", label: "X / Official Website" },
] as const;

export type PlatformKey = (typeof PLATFORMS)[number]["key"];

export interface Credit {
  role: string;
  name: string;
}

export interface Release {
  /** URL segment: /r/<slug>. */
  slug: string;
  type: ReleaseType;
  title: string;
  /** Artist (music) or director (film). */
  artist: string;
  /** Free text, e.g. "27 November 2026" or "December 2026". */
  releaseDate: string;
  description: string;
  /** A path inside /public, an https URL, or an uploaded image (data URL). */
  artworkUrl: string;
  artworkAlt?: string;
  /** Optional photo credit shown under the cover. */
  artworkCredit?: { label: string; href: string };
  /** The 11-character YouTube video ID, or "" for none. */
  youtubeId: string;
  /** Accessible name of the video player. Defaults to the title and artist. */
  videoTitle?: string;
  credits: Credit[];
  /** Streaming and social links. Leave a platform empty to hide it. */
  links: Partial<Record<PlatformKey, string>>;
  /**
   * Sample content: shows a "Sample" badge, the placeholder-video note and a
   * "Demo link" tag on every link.
   */
  sample?: boolean;
  /** Caption under the video, e.g. to flag a placeholder. */
  videoNote?: string;
}
