"use client";

import { Download, Play, QrCode, X } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { copyToClipboard } from "@/lib/clipboard";
import { drawQr, qrModules, qrPng } from "@/lib/qr";
import { useToast } from "./toast";

/** Sent by any play button on the page; the theatre loads its video, and the cover shows it playing. */
const PLAY_EVENT = "firstlight:play-video";

export type TheaterVideo = {
  provider: "YouTube" | "Vimeo";
  /** Player address; autoplay is added when the visitor presses play. */
  src: string;
  title: string;
  /** Shown until the player loads. */
  poster: string;
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Loads the video in the theatre and brings it into view. */
function playVideo(theaterId: string) {
  window.dispatchEvent(new Event(PLAY_EVENT));
  document.getElementById(theaterId)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
}

/** True once any play button on the page has started the video. */
function useVideoStarted() {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const start = () => setStarted(true);
    window.addEventListener(PLAY_EVENT, start);
    return () => window.removeEventListener(PLAY_EVENT, start);
  }, []);
  return started;
}

type HeroArtProps = {
  /** The cover image or generated cover. */
  children: ReactNode;
  music: boolean;
  framing: string;
  /** The theatre's id, when there is a video to play. */
  theaterId?: string;
  playLabel?: string;
};

/**
 * The cover: for a song, a square sleeve with a record behind it that slides out
 * while the video plays; for a film, a still or a poster. The play button in its
 * middle starts the video in the theatre below.
 */
export function HeroArt({ children, music, framing, theaterId, playLabel }: HeroArtProps) {
  const started = useVideoStarted();
  const play = theaterId ? (
    <button type="button" className="rv-center-play" aria-label={playLabel} onClick={() => playVideo(theaterId)}>
      <Play aria-hidden="true" className="size-4 translate-x-px" fill="currentColor" strokeWidth={0} />
    </button>
  ) : null;

  return (
    <div className="rv-art" data-playing={started || undefined}>
      {music ? (
        <div className="rv-vinyl">
          <div className="rv-record" aria-hidden="true">
            <div className="rv-record-sheen" />
          </div>
          <div className="rv-sleeve">
            {children}
            {play}
          </div>
        </div>
      ) : (
        <div className="rv-frame" data-framing={framing}>
          {children}
          {play}
        </div>
      )}
    </div>
  );
}

/** Bar heights for the teaser's waveform, in percent. */
const WAVE = [24, 42, 34, 62, 82, 52, 70, 92, 58, 46, 76, 100, 72, 50, 86, 66, 42, 74, 94, 60, 44, 80, 64, 48, 72, 56, 38, 66, 52, 40, 32, 24];

/**
 * The teaser strip under the description: a play button that starts the video in
 * the theatre, and a waveform that moves while it plays. It makes no sound itself.
 */
export function TeaserBar({ theaterId, label, provider }: { theaterId: string; label: string; provider: string }) {
  const started = useVideoStarted();
  return (
    <div className="rv-teaser" data-playing={started || undefined}>
      <button type="button" className="rv-teaser-play" aria-label={label} onClick={() => playVideo(theaterId)}>
        <Play aria-hidden="true" className="size-3.5 translate-x-px" fill="currentColor" strokeWidth={0} />
      </button>
      <div className="rv-wave" aria-hidden="true">
        {WAVE.map((height, index) => (
          <span key={index} style={{ height: `${height}%`, animationDelay: `${(index % 8) * -0.14}s` }} />
        ))}
      </div>
      <span className="rv-teaser-label">{started ? "Playing below" : provider}</span>
    </div>
  );
}

/** The video, loaded when the visitor presses play, or a moving visualizer. */
export function Theater({ video, heading }: { video: TheaterVideo; heading: ReactNode }) {
  const [mode, setMode] = useState<"video" | "visualizer">("video");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const play = () => {
      setMode("video");
      setLoaded(true);
    };
    window.addEventListener(PLAY_EVENT, play);
    return () => window.removeEventListener(PLAY_EVENT, play);
  }, []);

  const join = video.src.includes("?") ? "&" : "?";

  return (
    <>
      <div className="rv-card-head">
        {heading}
        <div className="rv-seg" role="group" aria-label="Show">
          {(["video", "visualizer"] as const).map((option) => (
            <button
              key={option}
              type="button"
              className="rv-seg-btn"
              aria-pressed={mode === option}
              onClick={() => {
                setMode(option);
                if (option === "visualizer") setLoaded(false);
              }}
            >
              {option === "video" ? "Video" : "Visualizer"}
            </button>
          ))}
        </div>
      </div>
      {mode === "video" ? (
        loaded ? (
          <div className="rv-viewport">
            <iframe
              src={`${video.src}${join}autoplay=1`}
              title={video.title}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <button type="button" className="rv-viewport rv-poster" onClick={() => window.dispatchEvent(new Event(PLAY_EVENT))}>
            {video.poster ? (
              // The poster comes from the video host or the author's cover address.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={video.poster} alt="" referrerPolicy="no-referrer" decoding="async" />
            ) : null}
            <span className="rv-big-play" aria-hidden="true">
              <Play className="size-5 translate-x-px" fill="currentColor" strokeWidth={0} />
            </span>
            <span className="rv-viz-hud">{video.provider} · Tap to play</span>
            <span className="sr-only">Play {video.title}</span>
          </button>
        )
      ) : (
        <Visualizer />
      )}
    </>
  );
}

/**
 * Hairline rings, an ink wave and a lime dot circling on pale stone: a moving
 * picture with no sound. Tapping it calms it or sets it going again.
 */
function Visualizer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(true);
  const runningRef = useRef(running);

  useLayoutEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    const element = canvas.current;
    const g = element?.getContext("2d");
    if (!element || !g) return;
    const still = reducedMotion();
    let frame = 0;
    let amp = 1;
    let clock = 0;
    let last = 0;

    const draw = (now: number) => {
      const rect = element.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width;
      const h = rect.height;
      if (w > 0 && (element.width !== Math.round(w * dpr) || element.height !== Math.round(h * dpr))) {
        element.width = Math.round(w * dpr);
        element.height = Math.round(h * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      amp += ((runningRef.current ? 1 : 0.22) - amp) * 0.06;
      // The clock slows with the motion, so calming it doesn't jump.
      clock += last ? Math.min(now - last, 50) * 0.001 * (0.35 + amp * 0.65) : 0;
      last = now;
      const t = still ? 1.2 : clock;
      const cx = w / 2;
      const cy = h / 2;
      const short = Math.min(w, h);

      g.fillStyle = "#f6f7f4";
      g.fillRect(0, 0, w, h);

      for (let ring = 0; ring < 4; ring++) {
        const radius = short * (0.15 + ring * 0.085) + Math.sin(t * (1.8 + ring * 0.3) + ring) * 7 * amp;
        g.beginPath();
        g.arc(cx, cy, radius, 0, Math.PI * 2);
        g.strokeStyle = `rgba(14, 32, 20, ${0.16 - ring * 0.03})`;
        g.lineWidth = 1.1;
        g.stroke();
      }

      g.beginPath();
      for (let x = 0; x <= w; x += 5) {
        const nx = x / w;
        const envelope = Math.sin(nx * Math.PI);
        const y = cy + Math.sin(nx * 9 + t * 2.8) * 24 * amp * envelope + Math.cos(nx * 17 - t * 2.1) * 9 * amp * envelope;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = "#0e2014";
      g.lineWidth = 1.8;
      g.stroke();

      const angle = t * 1.4;
      const orbit = short * 0.235;
      g.beginPath();
      g.arc(cx + Math.cos(angle) * orbit, cy + Math.sin(angle) * orbit, 4, 0, Math.PI * 2);
      g.fillStyle = "#b8f02e";
      g.fill();

      if (!still) frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <button
      type="button"
      className="rv-viewport rv-poster"
      aria-pressed={running}
      aria-label={running ? "Calm the visualizer (a moving picture, no sound)" : "Animate the visualizer (a moving picture, no sound)"}
      onClick={() => setRunning((r) => !r)}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <span className="rv-viz-hud" aria-hidden="true">
        Visualizer · No sound
      </span>
    </button>
  );
}

/** "Share & QR": the page's link to copy, and a QR code for posters. */
export function ShareQr({ path, slug }: { path: string; slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const qrCanvas = useRef<HTMLCanvasElement>(null);
  const toast = useToast();
  const [url, setUrl] = useState("");
  const modules = useMemo(() => (url ? qrModules(url) : null), [url]);

  useEffect(() => {
    if (qrCanvas.current && modules) drawQr(qrCanvas.current, modules, 4);
  }, [modules]);

  // Next keeps visited pages mounted (hidden); close the dialog when this one is left.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        className="rv-btn rv-btn-light"
        aria-haspopup="dialog"
        onClick={() => {
          setUrl(new URL(path, window.location.origin).toString());
          dialog.current?.showModal();
        }}
      >
        <QrCode aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
        Share &amp; QR
      </button>
      <dialog
        ref={dialog}
        className="rv-dialog"
        aria-labelledby={`share-${slug}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="rv-dialog-head">
          <h2 id={`share-${slug}`} className="rv-dialog-title">
            Share &amp; QR
          </h2>
          <button type="button" className="rv-close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </button>
        </div>
        <div className="rv-url-row">
          <input readOnly value={url} aria-label="Release link" className="rv-url-input" onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="rv-btn rv-btn-dark rv-btn-sm"
            onClick={async () => toast.show((await copyToClipboard(url)) ? "Release link copied" : "Select the link and copy it")}
          >
            Copy Link
          </button>
        </div>
        {modules ? (
          <div className="rv-qr">
            <canvas ref={qrCanvas} className="rv-qr-code" role="img" aria-label="QR code for this release page" />
            <div className="rv-qr-text">
              <p className="rv-qr-title">Release QR Code</p>
              <p className="rv-note">Opens this page when scanned. Download it for posters and stories.</p>
              <button
                type="button"
                className="rv-btn rv-btn-light rv-btn-sm"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = qrPng(modules);
                  link.download = `firstlight-${slug}-qr.png`;
                  link.click();
                  toast.show("QR code downloaded");
                }}
              >
                <Download aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
                Download QR PNG
              </button>
            </div>
          </div>
        ) : url ? (
          <p className="rv-note">This link holds too much to fit in a QR code. Share the link instead.</p>
        ) : null}
        {toast.element}
      </dialog>
    </>
  );
}
