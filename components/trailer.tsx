import { ArrowUpRight } from "lucide-react";
import type { Release } from "@/content/types";
import { getTypeCopy, getYouTubeEmbedUrl, getYouTubeWatchUrl } from "@/lib/release";
import { ReleaseTitle } from "./release-title";
import { SectionHeading } from "./section-heading";
import { TrailerPlayer } from "./trailer-player";

export function Trailer({ release }: { release: Release }) {
  const copy = getTypeCopy(release.type);
  const { video } = release;

  return (
    <section id="trailer" aria-labelledby="trailer-heading" className="shell py-20 sm:py-24 lg:py-28">
      <SectionHeading
        id="trailer-heading"
        index="01"
        aside={
          <a
            href={getYouTubeWatchUrl(video.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            className="caps group inline-flex items-center gap-1.5 text-muted transition-colors hover:text-bone"
          >
            <span className="hidden sm:inline">Watch on&nbsp;</span>YouTube
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        }
      >
        {copy.media}
      </SectionHeading>

      <div className="reveal relative mt-10 aspect-video overflow-hidden bg-ink-raised ring-1 ring-line sm:mt-14">
        <TrailerPlayer
          embedUrl={getYouTubeEmbedUrl(video.youtubeId)}
          embedTitle={video.title}
          // The name repeats the visible title card, so voice users can say what they see.
          playLabel={`Play ${copy.media}: ${release.title}`}
          posterSrc={release.artwork.src}
          eyebrow={copy.media}
          heading={<ReleaseTitle title={release.title} emphasis={release.titleEmphasis} />}
        />
      </div>

      {video.note ? <p className="mt-4 text-sm text-subtle">{video.note}</p> : null}
    </section>
  );
}
