import type { Release } from "@/content/types";
import { formatReleaseDate, getTypeCopy } from "@/lib/release";
import { RichText } from "./rich-text";
import { SectionHeading } from "./section-heading";

export function About({ release }: { release: Release }) {
  const copy = getTypeCopy(release.type);
  const [lede, ...paragraphs] = release.synopsis;

  const information = [
    { label: "Release type", value: copy.label },
    {
      label: "Released",
      value: <time dateTime={release.releaseDate}>{formatReleaseDate(release.releaseDate)}</time>,
    },
    ...release.facts.map((fact) => ({ label: fact.label, value: fact.value })),
    ...(release.catalogNumber ? [{ label: "Catalogue", value: release.catalogNumber }] : []),
  ];

  return (
    <section id="about" aria-labelledby="about-heading" className="shell py-20 sm:py-24 lg:py-28">
      <SectionHeading id="about-heading" index="02">
        About the {copy.noun}
      </SectionHeading>

      <div className="mt-12 grid gap-16 sm:mt-16 lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-8 lg:col-start-5">
          {lede ? (
            <p className="reveal font-serif text-[clamp(1.625rem,1.15rem+1.6vw,2.625rem)] leading-[1.24] font-light tracking-[-0.01em] text-pretty text-bone">
              <RichText text={lede} />
            </p>
          ) : null}
          {paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="reveal mt-8 max-w-[40rem] text-[1.0625rem] leading-[1.75] text-pretty text-muted sm:text-lg"
            >
              <RichText text={paragraph} />
            </p>
          ))}
        </div>

        <aside aria-labelledby="release-info-heading" className="lg:col-span-3 lg:row-start-1">
          <h3 id="release-info-heading" className="caps text-subtle">
            Release information
          </h3>
          <dl className="mt-5 border-t border-line">
            {information.map((item) => (
              <div
                key={item.label}
                className="flex items-baseline justify-between gap-6 border-b border-line py-3.5 text-[0.9375rem]"
              >
                <dt className="text-muted">{item.label}</dt>
                <dd className="text-right text-bone">{item.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      {release.quote ? (
        <figure className="reveal mx-auto mt-24 max-w-5xl text-center sm:mt-32">
          <blockquote className="font-serif text-[clamp(1.875rem,1.2rem+2.6vw,3.75rem)] leading-[1.12] font-light tracking-[-0.015em] text-balance text-bone italic">
            <p>
              <span aria-hidden="true" className="text-accent">
                “
              </span>
              <RichText text={release.quote.text} />
              <span aria-hidden="true" className="text-accent">
                ”
              </span>
            </p>
          </blockquote>
          <figcaption className="caps mt-8 text-muted">
            {release.quote.attribution}
            {release.quote.attribution === release.creator.name ? `, ${release.creator.role}` : ""}
          </figcaption>
        </figure>
      ) : null}

      <div className="mt-24 grid gap-6 border-t border-line pt-8 sm:mt-32 lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-4">
          <p className="caps text-subtle">{release.creator.role}</p>
          <h3 className="mt-3 font-serif text-4xl font-light tracking-[-0.015em] text-bone sm:text-5xl">
            {release.creator.name}
          </h3>
        </div>
        <p className="max-w-[40rem] text-[1.0625rem] leading-[1.75] text-pretty text-muted sm:text-lg lg:col-span-7 lg:col-start-5 lg:pt-1">
          <RichText text={release.creator.bio} />
        </p>
      </div>
    </section>
  );
}
