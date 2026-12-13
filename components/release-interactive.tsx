"use client";

import { Play, Share2, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { copyToClipboard } from "@/lib/clipboard";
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

/** The video, loaded when the visitor presses play. */
export function Theater({ video, heading }: { video: TheaterVideo; heading: ReactNode }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const play = () => setLoaded(true);
    window.addEventListener(PLAY_EVENT, play);
    return () => window.removeEventListener(PLAY_EVENT, play);
  }, []);

  const join = video.src.includes("?") ? "&" : "?";

  return (
    <>
      <div className="rv-card-head">{heading}</div>
      {loaded ? (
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
      )}
    </>
  );
}

/** "Share & QR": the page's link to copy, and a QR code for posters. */
export function ShareLink({ path, slug }: { path: string; slug: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const [url, setUrl] = useState("");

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
        <Share2 aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
        Share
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
            onClick={async () => toast.show((await copyToClipboard(url)) ? "Release link copied" : "Select the link and copy it")}
          >
            Copy Link
          </button>
        </div>
        {toast.element}
      </dialog>
    </>
  );
}
