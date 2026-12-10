import { About } from "@/components/about";
import { Credits } from "@/components/credits";
import { Hero } from "@/components/hero";
import { Listen } from "@/components/listen";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Trailer } from "@/components/trailer";
import { release } from "@/content/release";
import { getSiteUrl, getStructuredData } from "@/lib/release";

export default function ReleasePage() {
  const structuredData = getStructuredData(release, getSiteUrl());

  return (
    <>
      <a
        href="#main"
        className="caps sr-only z-80 bg-bone px-4 py-3 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <SiteHeader release={release} />

      <main id="main">
        <Hero release={release} />
        <Trailer release={release} />
        <About release={release} />
        <Credits release={release} />
        <Listen release={release} />
      </main>

      <SiteFooter release={release} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
