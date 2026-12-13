"use client";

import { Download, Pause, Play, QrCode, X } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { copyToClipboard } from "@/lib/clipboard";
import { drawQr, qrModules, qrPng } from "@/lib/qr";
import { useToast } from "./toast";

/** Sent by the hero's play button; the theater starts its video. */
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

/** The cover, tilting toward the pointer, with a play button when there is a video. */
export function HeroArt({ children, theaterId, playLabel }: { children: ReactNode; theaterId?: string; playLabel?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    const element = box.current;
    if (!element || event.pointerType !== "mouse" || reducedMotion()) return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg)`;
  }

  return (
    <div className="rv-tilt">
      <div
        ref={box}
        className="rv-tilt-inner"
        data-playing={playing || undefined}
        onPointerMove={tilt}
        onPointerLeave={() => {
          if (box.current) box.current.style.transform = "";
        }}
      >
        {children}
        {theaterId ? (
          <button
            type="button"
            className="rv-center-play"
            aria-label={playLabel}
            onClick={() => {
              setPlaying(true);
              window.dispatchEvent(new Event(PLAY_EVENT));
              document.getElementById(theaterId)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
            }}
          >
            <Play aria-hidden="true" className="size-4 translate-x-px" fill="currentColor" strokeWidth={0} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** The video, loaded when the visitor presses play, or an animated visualizer. */
export function Theater({ video, cinema, heading }: { video: TheaterVideo; cinema: boolean; heading: ReactNode }) {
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
      <div className="rv-viz-shell">
        {mode === "video" ? (
          loaded ? (
            <div className="rv-viewport" data-cinema={cinema || undefined}>
              <iframe
                src={`${video.src}${join}autoplay=1`}
                title={video.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <button type="button" className="rv-viewport rv-poster" data-cinema={cinema || undefined} onClick={() => setLoaded(true)}>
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
          <Visualizer cinema={cinema} />
        )}
      </div>
    </>
  );
}

/** Three drifting lines and a lime glow: a moving picture, with no sound. */
function Visualizer({ cinema }: { cinema: boolean }) {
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
      g.fillStyle = "#f5f6f0";
      g.fillRect(0, 0, w, h);
      amp += ((runningRef.current ? 1 : 0.25) - amp) * 0.08;
      const t = still ? 1.2 : now * 0.001;

      const glow = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
      glow.addColorStop(0, `rgba(196,255,58,${0.36 * amp})`);
      glow.addColorStop(1, "rgba(196,255,58,0)");
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);

      for (let line = 0; line < 3; line++) {
        g.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const nx = x / w;
          const envelope = Math.sin(nx * Math.PI);
          const y =
            h / 2 +
            Math.sin(nx * (6 + line * 3) + t * (1.8 + line * 0.6)) * (26 + line * 12) * amp * envelope +
            Math.cos(nx * 13 - t * 2.2) * 10 * amp * envelope;
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokeStyle = line === 0 ? "#0e2014" : line === 1 ? "#589c0c" : "rgba(14,32,20,0.2)";
        g.lineWidth = line === 0 ? 2.2 : 1.2;
        g.stroke();
      }
      if (!still) frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <div className="rv-viewport" data-cinema={cinema || undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        <span className="rv-viz-hud">Visualizer</span>
      </div>
      <div className="rv-viz-bar">
        <button
          type="button"
          className="rv-btn rv-btn-dark rv-btn-icon"
          aria-label={running ? "Calm the visualizer" : "Animate the visualizer"}
          aria-pressed={running}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? (
            <Pause aria-hidden="true" className="size-3.5" fill="currentColor" strokeWidth={0} />
          ) : (
            <Play aria-hidden="true" className="size-3.5 translate-x-px" fill="currentColor" strokeWidth={0} />
          )}
        </button>
        <span className="rv-mono">A moving picture · no sound</span>
      </div>
    </>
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
        <QrCode aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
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
            Share this release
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
            onClick={async () => toast.show((await copyToClipboard(url)) ? "Link copied to clipboard" : "Select the link and copy it")}
          >
            Copy URL
          </button>
        </div>
        {modules ? (
          <div className="rv-qr">
            <canvas ref={qrCanvas} className="rv-qr-code" role="img" aria-label="QR code for this release page" />
            <div className="rv-qr-text">
              <p className="rv-qr-title">Poster QR Badge</p>
              <p className="rv-note">Opens this page when scanned.</p>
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
          <p className="rv-note rv-qr">This link holds too much to fit in a QR code. Share the link instead.</p>
        ) : null}
        {toast.element}
      </dialog>
    </>
  );
}
