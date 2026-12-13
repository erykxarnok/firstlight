"use client";

import { Check, Clock, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { formatRuntime, parseVideo, youtubeThumbnail } from "@/lib/release";
import { VIDEO_LABELS } from "@/lib/studio-model";
import { CardHead, Choice, FieldError, FIELD_IDS, invalidProps, type CardProps } from "./studio-fields";

export function VideoCard({ format, draft, update, errors, clearError, notify, attempt }: CardProps) {
  const video = parseVideo(draft.video);
  const music = format === "music";
  const vimeoId = !music && video?.provider === "vimeo" ? video.id : "";
  const [lookup, setLookup] = useState<{ id: string; runtime: string }>({ id: "", runtime: "" });

  // A film on Vimeo: ask Vimeo for its length, and fill in the runtime if it is still blank.
  useEffect(() => {
    if (!vimeoId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${vimeoId}`)}`, {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { duration?: number } | null) => {
        const minutes = data?.duration ? Math.max(1, Math.round(data.duration / 60)) : 0;
        const runtime = minutes ? String(minutes) : "";
        setLookup({ id: vimeoId, runtime });
        if (runtime) update((d) => (d.runtime.trim() ? d : { ...d, runtime }));
      })
      .catch(() => setLookup({ id: vimeoId, runtime: "" }))
      .finally(() => window.clearTimeout(timer));
    return () => controller.abort();
  }, [vimeoId, update]);

  const runtimeNote = !vimeoId
    ? null
    : lookup.id !== vimeoId
      ? { pending: true, text: "Reading runtime from Vimeo…" }
      : lookup.runtime
        ? { pending: false, text: `Runtime from Vimeo · ${formatRuntime(lookup.runtime)}` }
        : { pending: true, text: "Runtime not found · add it in Core Details" };

  function applyAsCover() {
    if (video?.provider !== "youtube") return;
    const src = youtubeThumbnail(video.id);
    update((d) => ({ ...d, cover: { kind: "image", src, source: "video" }, coverInput: src }));
    clearError("cover");
    notify("Video thumbnail set as the cover");
  }

  return (
    <section className="st-card" aria-labelledby="studio-video-heading">
      <CardHead
        id="studio-video-heading"
        aside={
          music ? null : (
            <Choice
              label="What the video is"
              name="studio-video-label"
              variant="segment"
              options={VIDEO_LABELS}
              value={draft.videoLabel}
              onChange={(videoLabel) => update((d) => ({ ...d, videoLabel }))}
            />
          )
        }
      >
        {music ? "Music Video or Visualizer" : "Film or Trailer Link"}
      </CardHead>

      <div className="st-field">
        <label htmlFor={FIELD_IDS.video} className="sr-only">
          YouTube or Vimeo link
        </label>
        <input
          id={FIELD_IDS.video}
          className="st-input"
          type="text"
          inputMode="url"
          autoComplete="off"
          placeholder={music ? "Paste a YouTube or Vimeo music video or visualizer link" : "Paste a YouTube or Vimeo film link"}
          value={draft.video}
          onChange={(event) => {
            const value = event.target.value;
            update((d) => ({ ...d, video: value, sample: false }));
            clearError("video");
          }}
          {...invalidProps(errors, "video", attempt)}
        />
        <FieldError errors={errors} field="video" />
      </div>

      {/* Announced as it appears, so a pasted link is confirmed without looking. */}
      <div aria-live="polite">
        {video ? (
          <div className="st-video-strip">
            {video.provider === "youtube" ? (
              <div className="st-video-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={youtubeThumbnail(video.id)} alt="" referrerPolicy="no-referrer" decoding="async" />
                <span className="st-video-play" aria-hidden="true">
                  <Play className="size-5" fill="currentColor" strokeWidth={0} />
                </span>
              </div>
            ) : null}
            <div className="st-video-bar">
              <span className="st-video-found">
                <span className="st-video-ok">
                  <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />
                  {video.provider === "youtube" ? "YouTube" : "Vimeo"} video found
                </span>
                {runtimeNote ? (
                  <span className="st-runtime-pill" data-pending={runtimeNote.pending || undefined}>
                    <Clock aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.25} />
                    {runtimeNote.text}
                  </span>
                ) : null}
              </span>
              {video.provider === "youtube" ? (
                <button type="button" className="st-video-cover" onClick={applyAsCover}>
                  Use as Cover
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
