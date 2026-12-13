"use client";

import { useState } from "react";
import type { Framing, ReleaseType } from "@/content/types";
import type { CoverChoice, Draft } from "@/lib/studio-model";
import { GeneratedCover } from "../generated-cover";

/** The lettering a generated cover shows while the draft is still blank. */
export function coverLettering(format: ReleaseType, draft: Draft) {
  return {
    title: draft.title.trim() || (format === "music" ? "Untitled Song" : "Untitled Film"),
    artist: draft.creator.trim() || (format === "music" ? "Artist" : "Director"),
    kind: draft.kind,
  };
}

export const draftFraming = (format: ReleaseType, draft: Draft): Framing =>
  format === "music" ? "square" : draft.framing;

type CoverArtProps = {
  cover: CoverChoice;
  format: ReleaseType;
  draft: Draft;
  className?: string;
  /** Told when an image address fails to load. */
  onBroken?: (broken: boolean) => void;
};

/** A draft's cover, decorative: the Studio describes it in words elsewhere. */
export function CoverArt({ cover, format, draft, className = "st-cover-media", onBroken }: CoverArtProps) {
  const [failed, setFailed] = useState("");
  if (cover.kind === "generated") {
    return (
      <GeneratedCover
        recipe={cover}
        framing={draftFraming(format, draft)}
        {...coverLettering(format, draft)}
        className={className}
      />
    );
  }
  if (cover.kind === "image" && failed !== cover.src) {
    return (
      // Covers come from uploads and any web address, so next/image does not fit here.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={cover.src}
        src={cover.src}
        alt=""
        referrerPolicy="no-referrer"
        decoding="async"
        className={className}
        onLoad={() => onBroken?.(false)}
        onError={() => {
          setFailed(cover.src);
          onBroken?.(true);
        }}
      />
    );
  }
  return null;
}
