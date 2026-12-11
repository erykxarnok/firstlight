"use client";

import { useState } from "react";

/**
 * A cover from an address the release's author typed in. If it fails to
 * load, it is hidden and the gradient behind it shows instead of a broken image.
 */
export function CoverImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState("");
  if (!src || failedSrc === src) return null;

  return (
    // Any host may serve these covers, so next/image (which needs each host allow-listed) does not fit.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
