"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { SITE_NAME } from "@/lib/release";
import { startSculpture, type SculptureController } from "./sculpture";
import { StudioQuickStart } from "./studio-quick-start";

export function HomeStage({ sampleHref }: { sampleHref: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SculptureController | null>(null);
  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);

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
    };
  }, []);

  return (
    <div ref={stageRef} className="home-stage">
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
          <span aria-hidden="true" className="home-wordmark-beam" />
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
          <StudioQuickStart />
          <Link href={sampleHref} className="home-sample-link">
            Or see a sample release
          </Link>
        </div>
      </main>
    </div>
  );
}
