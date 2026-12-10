import type { Release } from "@/content/types";
import { getTypeCopy } from "@/lib/release";
import { SectionHeading } from "./section-heading";

export function Credits({ release }: { release: Release }) {
  const { credits, studio } = release;
  // The studio leads the billing block, so its own credit is not repeated there.
  const billed = credits.filter((credit) => credit.name !== studio.legalName);

  return (
    <section id="credits" aria-labelledby="credits-heading" className="shell py-20 sm:py-24 lg:py-28">
      <SectionHeading id="credits-heading" index="03">
        Credits
      </SectionHeading>

      <dl className="mx-auto mt-16 max-w-4xl space-y-8 sm:mt-24 sm:space-y-7">
        {credits.map((credit) => (
          <div
            key={`${credit.role}-${credit.name}`}
            className="reveal grid gap-1.5 text-center sm:grid-cols-2 sm:items-baseline sm:gap-12"
          >
            <dt className="caps text-subtle sm:text-right">{credit.role}</dt>
            <dd className="font-serif text-[1.625rem] leading-tight font-light text-bone sm:text-left sm:text-[2rem]">
              {credit.name}
            </dd>
          </div>
        ))}
      </dl>

      {/* Poster-style billing block. It repeats the list above, so it is hidden from assistive tech. */}
      <p
        aria-hidden="true"
        className="billing-type reveal mx-auto mt-24 max-w-3xl text-center text-[0.8125rem] leading-[1.35] text-balance text-subtle sm:mt-32 sm:text-base"
      >
        <span className="text-[1.2em] whitespace-nowrap text-muted">{studio.legalName}</span> presents{" "}
        <span className="text-[1.2em] whitespace-nowrap text-muted">{release.title}</span>
        {billed.map((credit) => (
          <span key={`${credit.role}-${credit.name}`}>
            {" "}
            <span className="whitespace-nowrap">
              {credit.role} <span className="text-[1.2em] text-muted">{credit.name}</span>
            </span>
          </span>
        ))}
      </p>

      {release.isSample ? (
        <p className="mt-8 text-center text-sm text-balance text-subtle">
          Sample credits: the {getTypeCopy(release.type).noun} and the people named here are fictional.
        </p>
      ) : null}
    </section>
  );
}
