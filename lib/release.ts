import type { Release, ReleaseType } from "@/content/types";

/** Copy that changes with the kind of release. */
const TYPE_COPY: Record<
  ReleaseType,
  {
    label: string;
    /** How the page refers to the work in running text: "the film". */
    noun: string;
    byline: string;
    media: string;
    mediaShort: string;
    cta: string;
  }
> = {
  film: {
    label: "Short Film",
    noun: "film",
    byline: "A film by",
    media: "Official Trailer",
    mediaShort: "Trailer",
    cta: "Watch the trailer",
  },
  music: {
    label: "Music Release",
    noun: "release",
    byline: "Music by",
    media: "Official Video",
    mediaShort: "Video",
    cta: "Watch the video",
  },
};

export function getTypeCopy(type: ReleaseType) {
  return TYPE_COPY[type];
}

/** "27 November 2026". Dates are fixed to UTC so every visitor sees the same day. */
export function formatReleaseDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function getReleaseYear(isoDate: string) {
  return new Date(`${isoDate}T00:00:00Z`).getUTCFullYear();
}

/** Splits the title around `titleEmphasis` so that phrase can be italicised. */
export function splitTitle(title: string, emphasis?: string) {
  const index = emphasis ? title.indexOf(emphasis) : -1;
  if (!emphasis || index === -1) {
    return { before: title, emphasis: "", after: "" };
  }
  return {
    before: title.slice(0, index),
    emphasis,
    after: title.slice(index + emphasis.length),
  };
}

/** "All the Blue Hills — A film by Maren Holt" */
export function getHeadline(release: Release) {
  const { byline } = getTypeCopy(release.type);
  return `${release.title} — ${byline} ${release.creator.name}`;
}

export function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);

  // Set automatically by Vercel at build time.
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercelHost) return new URL(`https://${vercelHost}`);

  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

export function getYouTubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
}

/**
 * Privacy-enhanced embed URL. The player is only mounted after the visitor
 * presses play, so `autoplay=1` starts the video they asked for; nothing plays
 * on page load.
 */
export function getYouTubeEmbedUrl(id: string) {
  const params = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1" });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`;
}

/** schema.org description of the release for search engines. */
export function getStructuredData(release: Release, siteUrl: URL) {
  const url = siteUrl.toString();
  const image = new URL(release.artwork.src, siteUrl).toString();
  const studio = { "@type": "Organization", name: release.studio.legalName };
  const creator = { "@type": "Person", name: release.creator.name };

  if (release.type === "music") {
    return {
      "@context": "https://schema.org",
      "@type": "MusicRecording",
      name: release.title,
      description: release.logline,
      url,
      image,
      datePublished: release.releaseDate,
      byArtist: creator,
      recordLabel: studio,
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: release.title,
    description: release.logline,
    url,
    image,
    datePublished: release.releaseDate,
    director: creator,
    productionCompany: studio,
  };
}
