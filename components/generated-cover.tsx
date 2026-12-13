"use client";

import { useEffect, useRef } from "react";
import type { CoverRecipe, Framing } from "@/content/types";
import { COVER_SIZES, drawCover, type CoverLettering } from "@/lib/cover-art";

type GeneratedCoverProps = CoverLettering & {
  recipe: CoverRecipe;
  framing: Framing;
  /** Accessible description; leave out where the cover is decorative. */
  alt?: string;
  className?: string;
};

/** A cover drawn from its recipe, the same way in the Studio and on the release page. */
export function GeneratedCover({ recipe, framing, title, artist, kind, alt, className }: GeneratedCoverProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { preset, seed } = recipe;

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const draw = () => drawCover(element, { preset, seed }, framing, { title, artist, kind });
    draw();
    // The lettering uses the page's fonts; draw again once they have loaded.
    let live = true;
    void document.fonts?.ready.then(() => {
      if (live) draw();
    });
    return () => {
      live = false;
    };
  }, [preset, seed, framing, title, artist, kind]);

  const { width, height } = COVER_SIZES[framing];
  return (
    <canvas
      ref={canvas}
      width={width}
      height={height}
      className={className}
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
    />
  );
}
