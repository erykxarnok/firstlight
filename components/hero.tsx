import Image from "next/image";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import type { Release } from "@/content/types";
import { formatReleaseDate, getTypeCopy } from "@/lib/release";
import { ReleaseTitle } from "./release-title";

export function Hero({ release }: { release: Release }) {
  const copy = getTypeCopy(release.type);
  const { artwork } = release;
  const featuredFacts = release.facts.filter((fact) => fact.featured);

  return (
    <section
      id="top"
      aria-labelledby="release-title"
      className="relative isolate overflow-clip lg:min-h-svh"
    >
      {/* Ambient light: the key art, blurred into a soft halo behind the poster. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-3/4 opacity-50 [mask-image:radial-gradient(52%_58%_at_70%_48%,#000_0%,transparent_100%)] lg:block motion-safe:animate-fade"
      >
        <Image
          src={artwork.src}
          alt=""
          fill
          loading="eager"
          sizes="256px"
          className="scale-110 object-cover blur-[90px] saturate-[1.25]"
        />
      </div>

      <div className="lg:shell lg:grid lg:min-h-svh lg:grid-cols-12 lg:items-end lg:gap-x-12 lg:pt-28 lg:pb-14">
        {/* Key art */}
        <figure className="relative lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <div className="relative aspect-4/5 w-full overflow-hidden sm:aspect-square lg:aspect-auto lg:h-[min(calc(100svh-11rem),56rem)] lg:min-h-[30rem] lg:shadow-[0_50px_120px_-40px_rgb(0_0_0/0.9)]">
            <Image
              src={artwork.src}
              alt={artwork.alt}
              fill
              preload
              loading="eager"
              fetchPriority="high"
              quality={85}
              sizes="(min-width: 1024px) 40vw, 100vw"
              style={{ objectPosition: artwork.focus }}
              className="object-cover motion-safe:animate-dawn"
            />
            {/* Keeps the header legible over the sky, and lets the title sit on the slope. */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-ink/75 via-ink/30 to-transparent lg:hidden"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink via-ink/70 to-transparent lg:hidden"
            />
            <div aria-hidden="true" className="absolute inset-0 hidden ring-1 ring-bone/10 ring-inset lg:block" />
          </div>

          {artwork.credit ? (
            <figcaption className="caps mt-4 hidden justify-end text-subtle lg:flex">
              <a
                href={artwork.credit.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-bone"
              >
                Key art — {artwork.credit.label}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </figcaption>
          ) : null}
        </figure>

        {/* Release copy */}
        <div className="shell relative -mt-36 pb-16 sm:-mt-44 lg:col-span-7 lg:row-start-1 lg:mt-0 lg:px-0 lg:pb-0">
          <p className="caps flex flex-wrap items-center gap-x-3 gap-y-2 text-muted motion-safe:animate-rise">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            <span className="text-bone">{copy.label}</span>
            {release.catalogNumber ? (
              <>
                <span aria-hidden="true" className="h-px w-5 bg-line-strong" />
                <span>{release.catalogNumber}</span>
              </>
            ) : null}
            {release.isSample ? (
              <span className="ml-1 border border-line-strong px-2 py-1 text-[0.625rem] tracking-[0.18em] text-muted">
                Sample release
              </span>
            ) : null}
          </p>

          <h1
            id="release-title"
            className="mt-6 font-serif text-[clamp(3.5rem,1.4rem+7vw,9.25rem)] leading-[0.9] font-light tracking-[-0.028em] text-bone motion-safe:animate-rise motion-safe:[animation-delay:120ms] lg:mt-8"
          >
            <ReleaseTitle title={release.title} emphasis={release.titleEmphasis} breakBeforeEmphasis />
          </h1>

          <p className="mt-6 text-lg text-bone motion-safe:animate-rise motion-safe:[animation-delay:240ms] sm:text-xl lg:mt-8">
            <span className="text-muted">{copy.byline}</span> {release.creator.name}
          </p>

          <p className="mt-5 max-w-[34rem] font-serif text-[1.1875rem] leading-[1.55] text-pretty text-muted motion-safe:animate-rise motion-safe:[animation-delay:320ms] sm:text-xl">
            {release.logline}
          </p>

          <div className="mt-9 grid gap-3 motion-safe:animate-rise motion-safe:[animation-delay:420ms] sm:flex sm:flex-wrap">
            <a
              href="#trailer"
              className="caps group inline-flex h-12 items-center justify-center gap-3 bg-bone px-6 text-ink transition-colors duration-300 hover:bg-accent"
            >
              <Play aria-hidden="true" className="size-3.5 fill-current" strokeWidth={0} />
              {copy.cta}
            </a>
            <a
              href="#listen"
              className="caps group inline-flex h-12 items-center justify-center gap-3 border border-line-strong px-6 text-bone transition-colors duration-300 hover:border-bone/60 hover:bg-bone/5"
            >
              Listen &amp; Watch
              <ArrowDown
                aria-hidden="true"
                className="size-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={1.5}
              />
            </a>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-5 motion-safe:animate-rise motion-safe:[animation-delay:520ms] sm:grid-cols-3 lg:mt-16">
            <div className="col-span-2 sm:col-span-1">
              <dt className="caps text-subtle">Released</dt>
              <dd className="mt-1.5 text-[0.9375rem] text-bone">
                <time dateTime={release.releaseDate}>{formatReleaseDate(release.releaseDate)}</time>
              </dd>
            </div>
            {featuredFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="caps text-subtle">{fact.label}</dt>
                <dd className="mt-1.5 text-[0.9375rem] text-bone">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
