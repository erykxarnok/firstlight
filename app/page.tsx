import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PosterVisual } from "@/components/poster-visual";
import { sampleRelease } from "@/content/release";
import { SITE_NAME } from "@/lib/release";

export default function HomePage() {
  return (
    <main className="flex min-h-svh animate-page-in items-center justify-center px-3.5 py-5">
      <div className="relative flex min-h-[calc(100svh-40px)] w-full max-w-105 flex-col justify-between overflow-hidden rounded-[28px] border border-white/75 bg-stone shadow-card min-[37.5rem]:min-h-175 min-[37.5rem]:rounded-sheet">
        <header className="relative z-10 flex items-center justify-between gap-3 px-6 pt-6">
          <p className="wordmark">{SITE_NAME}</p>
          <Link href={`/r/${sampleRelease.slug}`} className="btn-pill">
            Sample Release
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
          </Link>
        </header>

        <div className="relative z-10 px-6.5 pt-6">
          <h1 className="text-[46px] leading-[0.94] font-extrabold tracking-[-0.045em] min-[37.5rem]:text-[54px]">
            <span className="block">Drop</span> <span className="block">Your</span>{" "}
            <span className="block">Next</span> <span className="block">Release</span>
          </h1>
          <p className="mt-3.5 max-w-66 text-sm leading-[1.45] font-medium text-forest-muted">
            One clean link for your new song or short film.
          </p>
        </div>

        <div aria-hidden="true" className="relative -mt-2.5 min-h-[315px] flex-1 overflow-hidden">
          <PosterVisual />
          <div className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-stone from-10% to-stone/0" />
          <div className="absolute inset-x-0 bottom-0 h-30 bg-linear-to-t from-forest/35 to-forest/0" />
        </div>

        <div className="absolute inset-x-5.5 bottom-5.5 z-10">
          <Link href="/studio" className="btn-primary">
            Open Studio
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
          </Link>
        </div>
      </div>
    </main>
  );
}
