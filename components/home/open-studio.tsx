"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";

type Ripple = { id: number; x: number; y: number; size: number };

/** "Open Studio": a link to the Studio, with a ripple where it was pressed. */
export function OpenStudio() {
  const nextRippleId = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  // The router keeps the home page (hidden) after you leave it: drop ripples
  // that would otherwise replay on the way back.
  useLayoutEffect(() => () => setRipples([]), []);

  function addRipple(event: MouseEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    // A click from the keyboard has no pointer position: ripple from the centre.
    const fromPointer = event.detail > 0;
    const x = (fromPointer ? event.clientX - rect.left : rect.width / 2) - size / 2;
    const y = (fromPointer ? event.clientY - rect.top : rect.height / 2) - size / 2;
    const id = ++nextRippleId.current;
    setRipples((current) => [...current, { id, x, y, size }]);
  }

  return (
    <Link href="/studio" className="home-cta" onClick={addRipple}>
      <span>Open Studio</span>
      <ArrowRight aria-hidden="true" className="home-cta-arrow" size={18} strokeWidth={2.5} />
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          aria-hidden="true"
          className="home-ripple"
          style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
          onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
        />
      ))}
    </Link>
  );
}
