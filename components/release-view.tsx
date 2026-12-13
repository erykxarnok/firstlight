import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PLATFORMS, type Framing, type Release } from "@/content/types";
import {
  SITE_NAME,
  getFormatLine,
  getFraming,
  getTypeLabel,
  getVideoLabel,
  isPlaceholderLink,
  vimeoEmbedUrl,
  youtubeEmbedUrl,
} from "@/lib/release";
import { CoverImage } from "./cover-image";
import { GeneratedCover } from "./generated-cover";
import { PlatformIcon } from "./platform-icon";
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
  const specChips = [
    specs.aspectRatio && `Aspect ${specs.aspectRatio}`,
    specs.language && `Language: ${specs.language}`,
    specs.studio && `Studio: ${specs.studio}`,
    specs.pipeline && `Pipeline: ${specs.pipeline}`,
  ].filter(Boolean) as string[];
  const musicChips = music
    ? ([release.duration && `Runtime ${release.duration}`, release.label && `Label: ${release.label}`].filter(Boolean) as string[])
    : [];
  const video = release.youtubeId
    ? { src: youtubeEmbedUrl(release.youtubeId), provider: "YouTube" }
    : release.vimeoId
      ? { src: vimeoEmbedUrl(release.vimeoId), provider: "Vimeo" }
      : null;

  return (
    <ReleaseShell
      theme={release.theme ?? "dark"}
      share={{
        title: `${release.title} — ${release.artist}`,
        text: release.description || `${getTypeLabel(release.type)} by ${release.artist}`,
        path: sharePath,
      }}
    >
      <main className="rv-main">
        <article className="rv-stack" aria-labelledby={`${ids}-title`}>
          <section className="rv-card rv-hero">
            <figure className="rv-figure">
              <div className="rv-artifact">
                {music ? (
                  <div className="rv-vinyl">
                    <div className="rv-record" aria-hidden="true">
                      <div className="rv-record-spin" />
                    </div>
                    <div className="rv-sleeve">
                      <ReleaseCover release={release} framing="square" sizes="232px" />
                    </div>
                  </div>
                ) : (
                  <div className="rv-frame" data-framing={framing}>
                    <ReleaseCover release={release} framing={framing} sizes={framing === "poster" ? "220px" : "(min-width: 600px) 540px, calc(100vw - 80px)"} />
                    <span className="rv-mark rv-mark-tl" aria-hidden="true" />
                    <span className="rv-mark rv-mark-tr" aria-hidden="true" />
                    <span className="rv-mark rv-mark-bl" aria-hidden="true" />
                    <span className="rv-mark rv-mark-br" aria-hidden="true" />
                  </div>
                )}
              </div>
              {release.artworkCredit && release.artworkUrl ? (
                <figcaption className="rv-credit-line">
                  <a href={release.artworkCredit.href} target="_blank" rel="noopener noreferrer">
                    {release.artworkCredit.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </figcaption>
              ) : null}
            </figure>

            <div className="rv-hero-text">
              <div className="rv-badges">
                <span className="rv-format">{getFormatLine(release)}</span>
                {release.sample ? <span className="rv-sample">Sample</span> : null}
              </div>
              <h1 id={`${ids}-title`} className="rv-title">
                {release.title}
              </h1>
              <p className="rv-byline">
                {music ? null : "Directed by "}
                <strong>{release.artist}</strong>
              </p>
              {release.genres?.length || musicChips.length ? (
                <ul className="rv-pills rv-pills-center" aria-label="Details">
                  {release.genres?.map((genre) => (
                    <li key={genre} className="rv-mood">
                      {genre}
                    </li>
                  ))}
                  {musicChips.map((chip) => (
                    <li key={chip} className="rv-meta">
                      {chip}
                    </li>
                  ))}
                </ul>
              ) : null}
              {release.description ? <p className="rv-description">{release.description}</p> : null}
            </div>
          </section>

          {!music && release.laurels?.length ? (
            <section className="rv-card rv-center" aria-labelledby={`${ids}-laurels`}>
              <h2 id={`${ids}-laurels`} className="rv-kicker">
                Selections &amp; Laurels
              </h2>
              <ul className="rv-pills rv-pills-center">
                {release.laurels.map((laurel) => (
                  <li key={laurel} className="rv-laurel">
                    <Sparkles aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
                    {laurel}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {video ? (
            <section className="rv-card rv-card-tight" aria-labelledby={`${ids}-video`}>
              <h2 id={`${ids}-video`} className="rv-kicker">
                {getVideoLabel(release)}
              </h2>
              <div className="rv-video">
                <iframe
                  src={video.src}
                  title={release.videoTitle ?? `${release.title} — ${release.artist} (${video.provider} video player)`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              {release.videoNote ? <p className="rv-note">{release.videoNote}</p> : null}
            </section>
          ) : null}

          {music && release.highlight ? (
            <section className="rv-card rv-center" aria-labelledby={`${ids}-lyric`}>
              <h2 id={`${ids}-lyric`} className="rv-kicker">
                Lyric Highlight
              </h2>
              <blockquote className="rv-lyric">“{release.highlight}”</blockquote>
            </section>
          ) : null}

          {!music && (release.note || specChips.length) ? (
            <section className="rv-card" aria-labelledby={`${ids}-note`}>
              <h2 id={`${ids}-note`} className="rv-kicker">
                {release.note ? "Director’s Note" : "Tech Specs"}
              </h2>
              {release.note ? <p className="rv-prose">{release.note}</p> : null}
              {specChips.length ? (
                <ul className="rv-pills" aria-label="Tech specs">
                  {specChips.map((chip) => (
                    <li key={chip} className="rv-meta">
                      {chip}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {music && release.tracks?.length ? (
            <section className="rv-card" aria-labelledby={`${ids}-tracks`}>
              <h2 id={`${ids}-tracks`} className="rv-kicker">
                Tracklist
              </h2>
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
                          <PlatformIcon platform={link.key} />
                        </span>
                        <span className="rv-link-text">
                          <span className="rv-link-label">{link.label}</span>
                          {link.demo ? <span className="rv-demo">Demo</span> : null}
                        </span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              {links.some((link) => link.demo) ? (
                <p className="rv-note">Demo links are placeholders, not this release’s real pages.</p>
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
        </article>
      </main>

      <footer className="rv-footer">
        <p className="rv-footer-mark">Presented on {SITE_NAME}</p>
        <Link href="/studio" className="rv-footer-link">
          Create a release page
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
        </Link>
      </footer>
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

