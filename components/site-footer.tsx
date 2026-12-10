import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { Release } from "@/content/types";
import { getHeadline, getReleaseYear, getTypeCopy } from "@/lib/release";
import { Wordmark } from "./wordmark";

export function SiteFooter({ release }: { release: Release }) {
  const { studio, artwork } = release;
  const copy = getTypeCopy(release.type);

  return (
    <footer className="border-t border-line">
      <div className="shell py-24 sm:py-36">
        <p className="reveal max-w-5xl font-serif text-[clamp(2.5rem,1.4rem+4.4vw,6.5rem)] leading-[0.98] font-light tracking-[-0.025em] text-balance text-bone italic">
          {studio.closingStatement}
        </p>
      </div>

      <div className="shell grid gap-12 border-t border-line py-12 md:grid-cols-12 md:gap-x-8">
        <div className="md:col-span-5">
          <a
            href="#top"
            aria-label={`${studio.name} — back to top`}
            className="-m-2 inline-block p-2 text-sm text-bone"
          >
            <Wordmark name={studio.name} />
          </a>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">{getHeadline(release)}</p>

          {release.isSample || artwork.credit ? (
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-subtle">
              {release.isSample
                ? `Sample release: the ${copy.noun} and the people named on this page are fictional.`
                : null}
              {artwork.credit ? (
                <>
                  {release.isSample ? " " : null}
                  Key art:{" "}
                  <a
                    href={artwork.credit.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-bone"
                  >
                    {artwork.credit.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  .
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        <nav aria-label="Social and streaming" className="md:col-span-7 lg:col-span-6 lg:col-start-7">
          <h2 className="caps text-subtle">Elsewhere</h2>
          {/* Columns follow the space available, so a long name never wraps mid-link. */}
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-6 gap-y-3">
            {release.links.map((link) => (
              <li key={link.platform}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-muted transition-colors hover:text-bone"
                >
                  {link.platform}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    strokeWidth={1.5}
                  />
                  <span className="sr-only">
                    {link.demo ? "(demo link, opens in a new tab)" : "(opens in a new tab)"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line py-8">
        <p className="text-xs text-subtle">
          © {getReleaseYear(release.releaseDate)} {studio.legalName}. All rights reserved.
        </p>
        <a
          href="#top"
          className="caps group -my-2 inline-flex items-center gap-2 py-2 text-muted transition-colors hover:text-bone"
        >
          Back to top
          <ArrowUp
            aria-hidden="true"
            className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
            strokeWidth={1.5}
          />
        </a>
      </div>
    </footer>
  );
}
