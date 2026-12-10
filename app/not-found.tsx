import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { sampleRelease } from "@/content/release";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-170 animate-page-in px-4 pt-6 pb-14">
      <header className="mb-4">
        <Link href="/" className="btn-pill">
          <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
          Home
        </Link>
      </header>
      <main className="sheet p-7 sm:p-10">
        <p className="badge bg-lime">Error 404</p>
        <h1 className="mt-5 text-[40px] leading-[0.98] font-extrabold tracking-[-0.04em] text-balance sm:text-[52px]">
          This page was never released.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-[1.6] font-medium text-ink-soft">
          The link may be mistyped, or the page has moved.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link href="/" className="btn-pill btn-pill-dark">
            Back to home
          </Link>
          <Link href="/studio" className="btn-pill">
            Open Studio
          </Link>
          <Link href={`/r/${sampleRelease.slug}`} className="btn-pill">
            See the sample
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
