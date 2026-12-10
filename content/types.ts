/**
 * Shape of a Firstlight release. Edit the values in `content/release.ts`;
 * this file only describes what each field means.
 */

/** Drives the release label ("Short Film" / "Music Release") and a few headings. */
export type ReleaseType = "film" | "music";

export interface Person {
  name: string;
  /** Shown under the name, e.g. "Writer & Director". */
  role: string;
  bio: string;
}

export interface Credit {
  role: string;
  name: string;
}

export interface ReleaseFact {
  label: string;
  value: string;
  /** Featured facts also appear in the hero, next to the release date. */
  featured?: boolean;
}

export interface ReleaseLink {
  /** Platform or destination name, e.g. "Spotify". */
  platform: string;
  /** What the visitor will find there, e.g. "Original score". */
  description: string;
  /** Verb shown on the link, e.g. "Listen", "Watch", "Follow". */
  action: string;
  href: string;
  /**
   * Mark links that do not point at the real release yet. Demo links are
   * labelled on the page so they are never mistaken for live ones.
   */
  demo?: boolean;
}

export interface Release {
  studio: {
    /** Short brand name, used in the page title and Open Graph site name. */
    name: string;
    /** Full name for credits and the copyright line. */
    legalName: string;
    /** One line that closes the page, above the footer. */
    closingStatement: string;
  };

  type: ReleaseType;
  /** Optional studio catalogue number, e.g. "FL–007". */
  catalogNumber?: string;
  /**
   * `true` while the page shows sample content: adds "Sample release" labels
   * and the footer notice. Set to `false` for a real launch.
   */
  isSample: boolean;

  title: string;
  /**
   * A phrase inside `title` to set in italics, e.g. "Blue Hills". When it ends
   * the title, it also starts a new line in the hero.
   */
  titleEmphasis?: string;
  /** The director (film) or artist (music). Used in the hero byline and About. */
  creator: Person;
  /** ISO date, YYYY-MM-DD. */
  releaseDate: string;

  /**
   * One or two sentences of plain text. Used in the hero, the meta
   * description and the share text.
   */
  logline: string;
  /**
   * Editorial description for the About section, one string per paragraph.
   * In the synopsis, bios, quote and intros, *asterisks* set a phrase in italics.
   */
  synopsis: string[];
  quote?: { text: string; attribution: string };
  facts: ReleaseFact[];
  /** Short line introducing the Listen & Watch links. */
  listenIntro?: string;

  artwork: {
    /** A path inside /public (e.g. "/artwork/key-art.jpg") or an https URL allowed in next.config.ts. */
    src: string;
    alt: string;
    /** CSS object-position used whenever the artwork is cropped. */
    focus?: string;
    credit?: { label: string; href: string };
  };

  video: {
    /** The 11-character ID from a YouTube URL: youtube.com/watch?v=<ID>. */
    youtubeId: string;
    /** Accessible name of the embedded player; describe the actual video. */
    title: string;
    /** Optional caption under the player, e.g. to flag a placeholder video. */
    note?: string;
  };

  credits: Credit[];
  links: ReleaseLink[];
}
