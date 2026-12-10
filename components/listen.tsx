import { ArrowUpRight } from "lucide-react";
import type { Release } from "@/content/types";
import { RichText } from "./rich-text";
import { SectionHeading } from "./section-heading";

export function Listen({ release }: { release: Release }) {
  const hasDemoLinks = release.links.some((link) => link.demo);

  return (
    <section id="listen" aria-labelledby="listen-heading" className="shell py-20 sm:py-24 lg:py-28">
      <SectionHeading id="listen-heading" index="04">
        Listen &amp; Watch
      </SectionHeading>

      {release.listenIntro ? (
        <p className="reveal mt-12 max-w-3xl font-serif text-[clamp(1.5rem,1.15rem+1.2vw,2.25rem)] leading-[1.25] font-light text-pretty text-bone sm:mt-16">
          <RichText text={release.listenIntro} />
        </p>
      ) : null}

      <ul className="mt-12 border-t border-line sm:mt-16">
        {release.links.map((link) => (
          <li key={link.platform} className="border-b border-line">
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-6 transition-colors duration-500 hover:bg-bone/[0.03] sm:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_7rem] sm:py-8"
            >
              <span className="font-serif text-[2rem] leading-none font-light tracking-[-0.015em] text-bone transition-transform duration-500 ease-cinematic group-hover:translate-x-2 sm:text-5xl">
                {link.platform}
              </span>
              <span className="col-start-1 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:col-start-2 sm:row-start-1">
                <span className="caps text-muted">{link.description}</span>
                {link.demo ? (
                  <span className="caps border border-dashed border-line-strong px-1.5 py-0.5 text-[0.625rem] tracking-[0.16em] text-subtle">
                    Demo link
                  </span>
                ) : null}
              </span>
              <span className="caps row-span-2 inline-flex items-center gap-2 justify-self-end text-muted transition-colors duration-300 group-hover:text-accent sm:row-span-1">
                {link.action}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-500 ease-cinematic group-hover:translate-x-1 group-hover:-translate-y-1"
                  strokeWidth={1.5}
                />
              </span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      {hasDemoLinks ? (
        <p className="mt-6 max-w-2xl text-sm text-subtle">
          Demo links lead to each platform’s home page, or to the placeholder video, until the
          release is live.
        </p>
      ) : null}
    </section>
  );
}
