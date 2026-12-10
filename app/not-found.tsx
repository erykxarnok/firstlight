import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { release } from "@/content/release";

export const metadata: Metadata = {
  title: `Page not found | ${release.studio.name}`,
};

export default function NotFound() {
  const { studio } = release;

  return (
    <main className="shell flex min-h-svh flex-col py-6 sm:py-8">
      <Link
        href="/"
        aria-label={`${studio.name} — back to the release`}
        className="-m-2 self-start p-2 text-[0.8125rem] text-bone md:text-sm"
      >
        <Wordmark name={studio.name} />
      </Link>

      <div className="my-auto max-w-4xl py-24">
        <p className="caps text-accent">Error 404</p>
        <h1 className="mt-6 font-serif text-[clamp(3rem,1.6rem+5.5vw,7rem)] leading-[0.92] font-light tracking-[-0.028em] text-balance text-bone">
          This page was never <em className="italic">released.</em>
        </h1>
        <p className="mt-8 max-w-md text-pretty text-muted">
          The link may be mistyped, or the page has moved. Everything about the release lives on
          one page.
        </p>
        <Link
          href="/"
          className="caps group mt-10 inline-flex h-12 items-center gap-3 bg-bone px-6 text-ink transition-colors duration-300 hover:bg-accent"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5"
            strokeWidth={1.75}
          />
          Back to {release.title}
        </Link>
      </div>
    </main>
  );
}
