"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { SITE_NAME } from "@/lib/release";
import { startSculpture, type SculptureController } from "./sculpture";

type Ripple = { id: number; x: number; y: number; size: number };

export function HomeStage({ sampleHref }: { sampleHref: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SculptureController | null>(null);
  const playingRef = useRef(false);
  const nextRippleId = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  // A layout effect, so the record is drawn before the page is painted. When the
  // router hides this page after a navigation, the cleanup stops the animation;
  // it starts again, as it was, when the page is shown.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    if (!stage || !canvas || !slot) return;

    const controller = startSculpture({
      stage,
      canvas,
      slot,
      initialPlaying: playingRef.current,
      onPlayingChange(next) {
        playingRef.current = next;
        setPlaying(next);
      },
    });
    controllerRef.current = controller;

    return () => {
      controller.destroy();
      controllerRef.current = null;
      // A ripple left over from the click that left the page would replay on return.
      setRipples([]);
    };
  }, []);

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
    <div ref={stageRef} className="home-stage" data-playing={playing ? "true" : undefined}>
      <div aria-hidden="true" className="home-atmosphere" />
      <canvas ref={canvasRef} aria-hidden="true" className="home-canvas" />
      <div aria-hidden="true" className="home-grain" />

      <header className="home-header">
        <button
          type="button"
          className="home-wordmark"
          aria-label={`${SITE_NAME} — straighten the record`}
          onClick={() => controllerRef.current?.reset()}
        >
          <span className="home-word home-word-first">First</span>
          <span className="home-word home-word-light">Light</span>
        </button>
      </header>

      <main className="home-main">
        <div className="home-editorial">
          <h1 className="home-title">
            <span className="home-line">
              <span className="home-line-inner">Your work deserves</span>
            </span>{" "}
            <span className="home-line">
              <span className="home-line-inner">
                a{" "}
                <span className="home-spotlight">
                  <span className="home-spotlight-word">spotlight</span>
                  <span aria-hidden="true" className="home-beam" />
                </span>
              </span>
            </span>
          </h1>
          <p className="home-subtitle">
            Share your release, your story, and everything around it — <strong>in one beautiful place.</strong>
          </p>
        </div>

        {/* The sculpture is drawn on the canvas behind this box, which takes the
            pointer and the keyboard: drag to tilt, click, Enter or Space to spin. */}
        <div
          ref={slotRef}
          role="button"
          tabIndex={0}
          aria-pressed={playing}
          aria-label="Spin the record faster"
          className="home-slot"
        />

        <div className="home-cta-slot">
          <Link href="/studio" className="home-cta" onClick={addRipple}>
            <span>Open Studio</span>
            <ArrowRight aria-hidden="true" className="home-cta-arrow" size={18} strokeWidth={2.25} />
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
          <Link href={sampleHref} className="home-sample-link">
            Or see a sample release
          </Link>
        </div>
      </main>
    </div>
  );
}
