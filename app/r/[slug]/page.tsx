import type { Metadata } from "next";
import { ReleaseView } from "@/components/release-view";
import { StoredRelease } from "@/components/stored-release";
import { sampleRelease } from "@/content/release";
import { getSiteUrl, getStructuredData, releasePath } from "@/lib/release";

/** The sample is built ahead of time; Studio releases render on request and fill in from their link. */
export function generateStaticParams() {
  return [{ slug: sampleRelease.slug }];
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]">): Promise<Metadata> {
  const { slug } = await params;

  if (slug !== sampleRelease.slug) {
    // The release lives in the link's #fragment, which never reaches the
    // server, so the tab title is made from the address: "midnight-echoes"
    // becomes "Midnight Echoes".
    return {
      title: titleFromSlug(slug),
      description: "A release page made with FIRSTLIGHT.",
      robots: { index: false, follow: false },
    };
  }

  const release = sampleRelease;
  const title = `${release.title} — ${release.artist}`;
  const description = release.description;
  const images = [{ url: release.artworkUrl, alt: release.artworkAlt ?? title }];

  return {
    title,
    description,
    alternates: { canonical: `/r/${release.slug}` },
    openGraph: {
      type: release.type === "film" ? "video.movie" : "music.song",
      title,
      description,
      url: `/r/${release.slug}`,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// The slug decides the whole page (the prerendered sample, or a release read
// from its link in the browser), so there is no frame for every release link
// to share. Navigations here wait for the page instead, which also keeps the
// sample's prerendered HTML complete rather than a placeholder.
export const instant = false;

export default async function ReleasePage({ params }: PageProps<"/r/[slug]">) {
  const { slug } = await params;

  if (slug !== sampleRelease.slug) return <StoredRelease slug={slug} />;

  const structuredData = getStructuredData(sampleRelease, getSiteUrl());

  return (
    <>
      <ReleaseView release={sampleRelease} sharePath={releasePath(sampleRelease, false)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}

function titleFromSlug(slug: string) {
  let text = slug;
  try {
    text = decodeURIComponent(slug);
  } catch {
    // A malformed escape: use the address as it is.
  }
  const words = text
    .split("-")
    .filter((word) => /^[\p{L}\p{N}]+$/u.test(word))
    .slice(0, 12);
  return words.length ? words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") : "Release";
}
