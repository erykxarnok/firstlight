"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { preconnect } from "react-dom";

type TrailerPlayerProps = {
  embedUrl: string;
  /** Accessible name of the iframe. */
  embedTitle: string;
  /** Accessible name of the play button. */
  playLabel: string;
  posterSrc: string;
  posterFocus?: string;
  eyebrow: string;
  heading: ReactNode;
};

/**
 * Shows a poster frame and mounts the YouTube player only when the visitor
 * presses play. The page stays light and nothing plays on load. Once mounted,
 * the player receives focus so keyboard controls work straight away.
 */
export function TrailerPlayer({
  embedUrl,
  embedTitle,
  playLabel,
  posterSrc,
  posterFocus = "50% 60%",
  eyebrow,
  heading,
}: TrailerPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  // Warm up the connection while the pointer approaches the button.
  function warmUp() {
    preconnect("https://www.youtube-nocookie.com");
    preconnect("https://i.ytimg.com");
  }

  if (playing) {
    return (
      <iframe
        ref={frameRef}
        src={embedUrl}
        title={embedTitle}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 size-full border-0"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      onPointerEnter={warmUp}
      onFocus={warmUp}
      aria-label={playLabel}
      className="group absolute inset-0 block size-full cursor-pointer overflow-hidden text-left focus-visible:outline-offset-[-6px]"
    >
      <Image
        src={posterSrc}
        alt=""
        fill
        sizes="(min-width: 90rem) 84rem, 100vw"
        style={{ objectPosition: posterFocus }}
        className="object-cover opacity-60 saturate-[0.85] transition-[opacity,transform] duration-[1600ms] ease-cinematic group-hover:scale-[1.03] group-hover:opacity-75"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-ink/5" />

      <span className="absolute inset-0 flex items-center justify-center">
        <span className="relative grid size-16 place-items-center rounded-full border border-bone/50 bg-ink/30 text-bone backdrop-blur-sm transition-all duration-500 ease-cinematic group-hover:scale-105 group-hover:border-accent group-hover:bg-accent group-hover:text-ink sm:size-24">
          <Play aria-hidden="true" className="ml-1 size-5 fill-current sm:size-7" strokeWidth={0} />
        </span>
      </span>

      {/* Title card. Hidden on narrow screens, where it would crowd the play button. */}
      <span className="absolute inset-x-0 bottom-0 hidden p-8 sm:block lg:p-12">
        <span className="caps block text-muted">{eyebrow}</span>{" "}
        <span className="mt-3 block font-serif text-4xl leading-tight font-light text-bone lg:text-5xl">
          {heading}
        </span>
      </span>
    </button>
  );
}
