import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PLATFORMS, type Release } from "@/content/types";
import { getTypeLabel, getVideoLabel, isPlaceholderLink, youtubeEmbedUrl } from "@/lib/release";
import { CoverImage } from "./cover-image";
import { PlatformIcon } from "./platform-icon";
import { ShareButton } from "./share-button";
import { SiteFooter } from "./site-footer";

type ReleaseViewProps = {
  release: Release;
  /** The link the Share button shares. */
  sharePath: string;
};

/** The public release page: the same layout for the sample and for Studio releases. */
export function ReleaseView({ release, sharePath }: ReleaseViewProps) {
  const links = PLATFORMS.flatMap(({ key, label }) => {
    const href = release.links[key];
    return href ? [{ key, label, href, demo: release.sample || isPlaceholderLink(href) }] : [];
  });
  // Visited pages stay in the DOM (hidden) after navigating away, so IDs are
  // made unique per release rather than shared by every release page.
  const ids = `release-${release.slug}`;
  const localArtwork = release.artworkUrl.startsWith("/");
  const coverAlt = release.artworkAlt ?? `Cover artwork for ${release.title} by ${release.artist}`;

  return (
    <div className="mx-auto max-w-170 animate-page-in px-4 pt-6 pb-14">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <Link href="/" className="btn-pill">
          <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
          Home
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/studio" className="btn-pill">
            Create Yours
          </Link>
          <ShareButton
            title={`${release.title} — ${release.artist}`}
            text={release.description || `${getTypeLabel(release.type)} by ${release.artist}`}
            path={sharePath}
          />
        </div>
      </header>

      <main>
        <article className="sheet flex flex-col gap-6 p-5 sm:p-6">
          <div>
            <figure>
              <div
                className={`relative aspect-16/10 overflow-hidden rounded-[26px] border border-forest/10 ${
                  release.artworkUrl ? "bg-forest" : "bg-linear-135 from-forest via-[#264823] via-55% to-lime-deep"
                }`}
              >
                {localArtwork ? (
                  <Image
                    src={release.artworkUrl}
                    alt={coverAlt}
                    fill
                    priority
                    quality={85}
                    sizes="(min-width: 42.5rem) 630px, calc(100vw - 74px)"
                    className="object-cover"
                  />
                ) : (
                  <CoverImage src={release.artworkUrl} alt={coverAlt} className="size-full object-cover" />
                )}
              </div>
              {release.artworkCredit ? (
                <figcaption className="mt-2 text-right text-xs font-medium text-forest-muted">
                  <a
                    href={release.artworkCredit.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-forest/30 underline-offset-3 hover:decoration-forest"
                  >
                    {release.artworkCredit.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </figcaption>
              ) : null}
            </figure>

            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge bg-lime">{getTypeLabel(release.type)}</span>
                  {release.sample ? <span className="badge border border-forest/20 bg-white/60">Sample</span> : null}
                </div>
                {release.releaseDate ? (
                  <p className="text-[13px] font-semibold text-forest-muted">{release.releaseDate}</p>
                ) : null}
              </div>
              <h1 className="mt-3 text-[32px] leading-[0.98] font-extrabold tracking-[-0.04em] text-balance break-words sm:text-[40px]">
                {release.title}
              </h1>
              <p className="mt-2 text-base font-semibold text-forest-muted">{release.artist}</p>
              {release.description ? (
                <p className="mt-3.5 text-[15px] leading-[1.65] font-medium text-pretty whitespace-pre-line text-ink-soft">
                  {release.description}
                </p>
              ) : null}
            </div>
          </div>

          {release.youtubeId ? (
            <section aria-labelledby={`${ids}-video`}>
              <h2 id={`${ids}-video`} className="section-label mb-2.5">
                {getVideoLabel(release.type)}
              </h2>
              <div className="aspect-video overflow-hidden rounded-[22px] bg-forest shadow-video">
                <iframe
                  src={youtubeEmbedUrl(release.youtubeId)}
                  title={release.videoTitle ?? `${release.title} — ${release.artist} (YouTube video player)`}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="block size-full border-0"
                />
              </div>
              {release.videoNote ? (
                <p className="mt-2.5 text-[12.5px] font-medium text-forest-muted">{release.videoNote}</p>
              ) : null}
            </section>
          ) : null}

          {links.length ? (
            <section aria-labelledby={`${ids}-links`}>
              <h2 id={`${ids}-links`} className="section-label mb-2.5">
                Listen &amp; Watch
              </h2>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.key}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="link-row group">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="link-icon">
                          <PlatformIcon platform={link.key} />
                        </span>
                        <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>{link.label}</span>
                          {link.demo ? <span className="demo-tag">Demo</span> : null}
                        </span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              {links.some((link) => link.demo) ? (
                <p className="mt-2.5 text-[12.5px] font-medium text-forest-muted">
                  Demo links are placeholders, not this release&apos;s real pages.
                </p>
              ) : null}
            </section>
          ) : null}

          {release.credits.length ? (
            <section aria-labelledby={`${ids}-credits`}>
              <h2 id={`${ids}-credits`} className="section-label mb-2.5">
                Production Credits
              </h2>
              <dl className="rounded-[22px] border border-forest/8 bg-white px-5 py-1.5">
                {release.credits.map((credit, index) => (
                  <div
                    key={`${credit.role}-${index}`}
                    className="flex items-baseline justify-between gap-4 border-b border-forest/8 py-[13px] text-sm last:border-b-0"
                  >
                    <dt className="font-medium text-forest-muted">{credit.role}</dt>
                    <dd className="text-right font-bold">{credit.name}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
