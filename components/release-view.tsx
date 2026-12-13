import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { SiteFooter } from "./message-page";
import { PLATFORMS, type Framing, type Release } from "@/content/types";
import {
  getFormatLine,
  getFraming,
  getVideoLabel,
  isPlaceholderLink,
  vimeoEmbedUrl,
  youtubeEmbedUrl,
  linkAction,
  youtubeThumbnail,
} from "@/lib/release";
import { CoverImage } from "./cover-image";
import { GeneratedCover } from "./generated-cover";
import { PlatformIcon } from "./platform-icon";
import { HeroArt, ShareQr, TeaserBar, Theater, type TheaterVideo } from "./release-interactive";
import { ReleaseShell } from "./release-shell";

type ReleaseViewProps = {
  release: Release;
  /** The link the Share button shares. */
  sharePath: string;
};

/** The public release page: the same layout for the samples and for Studio releases. */
export function ReleaseView({ release, sharePath }: ReleaseViewProps) {
  const music = release.type === "music";
  const links = PLATFORMS.flatMap(({ key, label }) => {
    const href = release.links[key];
    return href ? [{ key, label, href, demo: release.sample || isPlaceholderLink(href) }] : [];
  });
  // Visited pages stay in the DOM (hidden) after navigating away, so IDs are
  // made unique per release rather than shared by every release page.
  const ids = `release-${release.slug}`;
  const framing = getFraming(release);
  const specs = release.specs ?? {};
  // A film's specs and festival selections, as small chips under the director's note.
  const filmChips = music
    ? []
    : ([specs.aspectRatio, specs.language, specs.studio, specs.pipeline, ...(release.laurels ?? [])].filter(Boolean) as string[]);
  const musicChips = music
    ? ([release.duration && `Runtime ${release.duration}`, release.label && `Label: ${release.label}`].filter(Boolean) as string[])
    : [];
  const video = release.youtubeId
    ? { src: youtubeEmbedUrl(release.youtubeId), provider: "YouTube" }
    : release.vimeoId
      ? { src: vimeoEmbedUrl(release.vimeoId), provider: "Vimeo" }
      : null;

  const theaterId = `${ids}-theater`;
  // A film's main button should lead somewhere to watch it, when there is such a link.
  const primary = (release.type === "film" && links.find((link) => link.key === "youtube" || link.key === "vimeo")) || links[0];
  const theater: TheaterVideo | null = video
    ? {
        provider: video.provider as TheaterVideo["provider"],
        src: video.src,
        title: release.videoTitle ?? `${release.title} — ${release.artist} (${video.provider} video player)`,
        poster: release.youtubeId
          ? youtubeThumbnail(release.youtubeId)
          : release.artworkUrl && !release.artworkUrl.startsWith("/")
            ? release.artworkUrl
            : "",
      }
    : null;

  const videoLabel = getVideoLabel(release);
  // What the video is, for its play buttons: "Play the trailer", "Play the film".
  const kind = music ? "Music video" : /trailer/i.test(videoLabel) ? "Trailer" : "Film";

  return (
    <ReleaseShell>
      <main className="rv-main">
        <article className="rv-stack" aria-labelledby={`${ids}-title`}>
          <section className="rv-card rv-hero">
            <figure className="rv-figure">
              <HeroArt
                music={music}
                framing={framing}
                theaterId={theater ? theaterId : undefined}
                playLabel={theater ? `Play the ${kind.toLowerCase()}` : undefined}
              >
                {music ? (
                  <ReleaseCover release={release} framing="square" sizes="240px" />
                ) : (
                  <ReleaseCover
                    release={release}
                    framing={framing}
                    sizes={framing === "poster" ? "210px" : "(min-width: 760px) 440px, calc(100vw - 80px)"}
                  />
                )}
              </HeroArt>
              {release.artworkCredit && release.artworkUrl ? (
                <figcaption className="rv-credit-line">
                  <a href={release.artworkCredit.href} target="_blank" rel="noopener noreferrer">
                    {release.artworkCredit.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </figcaption>
              ) : null}
            </figure>

            <div className="rv-identity">
              <div className="rv-badges">
                <span className="rv-format">{getFormatLine(release)}</span>
                {release.sample ? <span className="rv-sample">Sample</span> : null}
              </div>
              <h1 id={`${ids}-title`} className="rv-title">
                {release.title}
              </h1>
              <p className="rv-byline">
                <span>
                  {music ? null : <span className="rv-directed">Directed by </span>}
                  <span className="rv-creator">{release.artist}</span>
                </span>
                {release.genres?.length ? (
                  <>
                    <span className="rv-sep" aria-hidden="true">
                      ·
                    </span>
                    <span className="rv-genres">{release.genres.join(" · ")}</span>
                  </>
                ) : null}
              </p>
              {release.description ? <p className="rv-description">{release.description}</p> : null}
            </div>

            {theater ? <TeaserBar theaterId={theaterId} label={`Play the ${kind.toLowerCase()}`} provider={theater.provider} /> : null}

            <div className="rv-actions">
              {primary ? (
                <a href={primary.href} target="_blank" rel="noopener noreferrer" className="rv-btn rv-btn-dark rv-btn-lg">
                  {linkAction(primary.key, primary.label)}
                  <ArrowRight aria-hidden="true" className="rv-lime size-4 shrink-0" strokeWidth={2.25} />
                  <span className="sr-only"> (opens in a new tab{primary.demo ? "; demo link" : ""})</span>
                </a>
              ) : theater ? (
                <a href={`#${theaterId}`} className="rv-btn rv-btn-dark rv-btn-lg">
                  {videoLabel}
                  <ArrowRight aria-hidden="true" className="rv-lime size-4 shrink-0" strokeWidth={2.25} />
                </a>
              ) : null}
              <ShareQr path={sharePath} slug={release.slug} />
            </div>
          </section>

          {theater ? (
            <section id={theaterId} className="rv-card" aria-labelledby={`${ids}-video`}>
              <Theater
                video={theater}
                heading={
                  <h2 id={`${ids}-video`} className="rv-kicker">
                    {videoLabel}
                  </h2>
                }
              />
              {release.videoNote ? <p className="rv-note">{release.videoNote}</p> : null}
            </section>
          ) : null}

          {music && (release.highlight || release.tracks?.length || musicChips.length) ? (
            <section className="rv-card" aria-labelledby={`${ids}-notes`}>
              <h2 id={`${ids}-notes`} className="rv-kicker">
                {release.tracks?.length ? (release.highlight ? "Liner Notes & Tracklist" : "Tracklist") : release.highlight ? "Lyric Highlight" : "Details"}
              </h2>
              {release.highlight ? (
                <figure className="rv-quote">
                  <blockquote>“{release.highlight}”</blockquote>
                </figure>
              ) : null}
              {release.tracks?.length ? (
                <ol className="rv-tracks">
                  {release.tracks.map((track, index) => (
                    <li key={`${track.title}-${index}`} className="rv-track">
                      <span className="rv-track-num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="rv-track-title">{track.title}</span>
                      {track.duration ? <span className="rv-track-time">{track.duration}</span> : null}
                    </li>
                  ))}
                </ol>
              ) : null}
              {musicChips.length ? (
                <ul className="rv-chips" aria-label="Details">
                  {musicChips.map((chip) => (
                    <li key={chip} className="rv-chip">
                      {chip}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {!music && (release.note || filmChips.length) ? (
            <section className="rv-card" aria-labelledby={`${ids}-note`}>
              <h2 id={`${ids}-note`} className="rv-kicker">
                {release.note ? "Director’s Note" : "Details"}
              </h2>
              {release.note ? <p className="rv-prose">{release.note}</p> : null}
              {filmChips.length ? (
                <ul className="rv-chips" aria-label="Specs and selections">
                  {filmChips.map((chip) => (
                    <li key={chip} className="rv-chip">
                      {chip}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {release.credits.length ? (
            <section className="rv-card" aria-labelledby={`${ids}-credits`}>
              <h2 id={`${ids}-credits`} className="rv-kicker">
                Production Credits
              </h2>
              <dl className="rv-credits">
                {release.credits.map((credit, index) => (
                  <div key={`${credit.role}-${index}`} className="rv-credit">
                    <dt>{credit.role}</dt>
                    <dd>{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          {links.length ? (
            <section className="rv-card" aria-labelledby={`${ids}-links`}>
              <h2 id={`${ids}-links`} className="rv-kicker">
                {music ? "Listen & Connect" : "Watch & Connect"}
              </h2>
              <ul className="rv-links">
                {links.map((link) => (
                  <li key={link.key}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="rv-link">
                      <span className="rv-link-main">
                        <span className="rv-link-icon">
                          <PlatformIcon platform={link.key} className="size-[17px]" />
                        </span>
                        <span className="rv-link-text">
                          <span className="rv-link-label">{link.label}</span>
                          {link.demo ? <span className="rv-demo">Demo</span> : null}
                        </span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="rv-link-arrow size-3" strokeWidth={2} />
                      <span className="sr-only"> (opens in a new tab{link.demo ? "; demo link" : ""})</span>
                    </a>
                  </li>
                ))}
              </ul>
              {links.some((link) => link.demo) ? (
                <p className="rv-note">Demo links are placeholders, not this release’s real pages.</p>
              ) : null}
            </section>
          ) : null}
        </article>
      </main>

      <SiteFooter />
    </ReleaseShell>
  );
}

/** The cover: a file in /public, any image address, or a cover drawn from its recipe. */
function ReleaseCover({ release, framing, sizes }: { release: Release; framing: Framing; sizes: string }) {
  const alt = release.artworkAlt ?? `Cover artwork for ${release.title} by ${release.artist}`;
  if (release.artworkUrl.startsWith("/")) {
    return <Image src={release.artworkUrl} alt={alt} fill priority quality={85} sizes={sizes} className="rv-cover-media" />;
  }
  if (release.artworkUrl) return <CoverImage src={release.artworkUrl} alt={alt} className="rv-cover-media" />;
  if (release.cover) {
    return (
      <GeneratedCover
        recipe={release.cover}
        framing={framing}
        title={release.title}
        artist={release.artist}
        kind={release.kind || (release.type === "film" ? "Short Film" : "Single")}
        alt={alt}
        className="rv-cover-media"
      />
    );
  }
  return null;
}

