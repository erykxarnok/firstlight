"use client";

import { Image as ImageIcon, Paintbrush, RefreshCw, Upload, Video, X } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { COVER_PRESETS, type CoverPreset } from "@/content/types";
import { COVER_PRESET_NAMES, COVER_SIZES } from "@/lib/cover-art";
import { readCoverFile } from "@/lib/image";
import { normalizeUrl, parseVideo, youtubeThumbnail } from "@/lib/release";
import type { Draft } from "@/lib/studio-model";
import { CoverArt, draftFraming } from "./cover-art";
import { CardHead, Choice, FieldError, FIELD_IDS, invalidProps, type CardProps } from "./studio-fields";

const SWATCHES: Record<CoverPreset, string> = {
  eclipse: "radial-gradient(circle at 65% 30%, #C4FF3A, #0C1A11 68%)",
  noir: "repeating-radial-gradient(circle at center, #C4FF3A 0 5px, #0C1A11 5px 10px)",
  solar: "linear-gradient(135deg, #F2F3ED 0%, #C4FF3A 52%, #1A380E 100%)",
  prism: "conic-gradient(from 45deg, #0C1A11, #285224, #C4FF3A, #0C1A11)",
};

export function CoverCard({ format, draft, update, errors, clearError, notify, attempt }: CardProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const studioId = useId();
  const [studioOpen, setStudioOpen] = useState(false);
  const [preset, setPreset] = useState<CoverPreset>(draft.cover.kind === "generated" ? draft.cover.preset : "eclipse");
  const [seed, setSeed] = useState(draft.cover.kind === "generated" ? draft.cover.seed : 1);
  const [dragOver, setDragOver] = useState(false);
  const [brokenSrc, setBrokenSrc] = useState("");

  const framing = draftFraming(format, draft);
  const { cover } = draft;
  const broken = cover.kind === "image" && brokenSrc === cover.src;
  const hasCover = cover.kind !== "none" && !broken;

  const setCover = (next: Draft["cover"], coverInput = "") => {
    update((d) => ({ ...d, cover: next, coverInput }));
    clearError("cover");
  };

  async function takeFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please choose an image file");
      return;
    }
    try {
      setCover({ kind: "image", src: await readCoverFile(file), source: "upload" });
      notify("Cover artwork uploaded");
    } catch {
      notify("That image couldn’t be read");
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void takeFile(event.dataTransfer.files[0]);
  }

  function applyVideoCover() {
    const video = parseVideo(draft.video);
    if (video?.provider === "youtube") {
      const thumbnail = youtubeThumbnail(video.id);
      setCover({ kind: "image", src: thumbnail, source: "video" }, thumbnail);
      notify("Video thumbnail set as the cover");
    } else if (video) {
      notify("Video covers work with YouTube links. Upload a still instead");
    } else {
      notify("Paste a YouTube link in the video card first");
      document.getElementById(FIELD_IDS.video)?.focus();
    }
  }

  function applyGenerated(nextSeed = seed) {
    setCover({ kind: "generated", preset, seed: nextSeed });
  }

  return (
    <section className="st-card" aria-labelledby="studio-cover-heading">
      <CardHead
        id="studio-cover-heading"
        aside={
          format === "film" ? (
            <Choice
              label="Cover framing"
              name="studio-framing"
              variant="segment"
              options={["poster", "still"] as const}
              value={draft.framing}
              text={(value) => (value === "poster" ? "2:3 Poster" : "16:9 Still")}
              onChange={(value) => update((d) => ({ ...d, framing: value }))}
            />
          ) : null
        }
      >
        Cover Artwork
      </CardHead>

      <div
        className="st-dropzone"
        data-drag-over={dragOver || undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(false);
        }}
        onDrop={onDrop}
      >
        <div className="st-cover-row">
          <div className="st-thumb" data-framing={framing}>
            <CoverArt
              cover={cover}
              format={format}
              draft={draft}
              onBroken={(isBroken) => setBrokenSrc(isBroken && cover.kind === "image" ? cover.src : "")}
            />
            {hasCover ? (
              <button type="button" className="st-thumb-clear" aria-label="Remove cover" onClick={() => setCover({ kind: "none" })}>
                <X aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
              </button>
            ) : (
              <span className="st-thumb-empty">
                <ImageIcon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                {broken ? "No image" : COVER_SIZES[framing].label}
              </span>
            )}
          </div>

          <div className="st-cover-actions">
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                void takeFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button type="button" className="st-btn st-btn-dark" onClick={() => fileInput.current?.click()}>
              <Upload aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              Upload Image
            </button>
            <button type="button" className="st-btn st-btn-light" onClick={applyVideoCover}>
              <Video aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              Use Video Cover
            </button>
            <button
              type="button"
              className="st-btn st-btn-light"
              aria-expanded={studioOpen}
              aria-controls={studioId}
              onClick={() => setStudioOpen((open) => !open)}
            >
              <Paintbrush aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              Cover Studio
            </button>
          </div>
        </div>

        <div id={studioId} className="st-gen" hidden={!studioOpen}>
          <div className="st-gen-head">
            <span className="st-kicker st-kicker-sm">Cover Studio · {COVER_SIZES[framing].label}</span>
            <button
              type="button"
              className="st-chip"
              onClick={() => {
                const next = seed + 1;
                setSeed(next);
                applyGenerated(next);
                notify("New variation applied");
              }}
            >
              <RefreshCw aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
              New Seed
            </button>
          </div>
          <fieldset>
            <legend className="sr-only">Cover style</legend>
            <div className="st-gen-grid">
              {COVER_PRESETS.map((option) => (
                <label key={option} className="st-gen-option">
                  <input
                    type="radio"
                    name="studio-cover-preset"
                    value={option}
                    checked={preset === option}
                    onChange={() => setPreset(option)}
                    className="st-choice-input"
                  />
                  <span className="st-gen-swatch" style={{ background: SWATCHES[option] }} aria-hidden="true" />
                  <span>{COVER_PRESET_NAMES[option]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            className="st-btn st-btn-dark st-btn-block"
            onClick={() => {
              applyGenerated();
              notify("Cover Studio artwork applied");
            }}
          >
            Apply Cover
          </button>
          <p className="st-muted">Drawn from your title and name, so it travels with your link.</p>
        </div>

        <div className="st-field">
          <label htmlFor={FIELD_IDS.cover} className="sr-only">
            Cover image address
          </label>
          <input
            id={FIELD_IDS.cover}
            className="st-input"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder={cover.kind === "image" && cover.source === "upload" ? "Uploaded image in use" : "Paste cover image URL (https://...)"}
            value={draft.coverInput}
            onChange={(event) => {
              const value = event.target.value;
              const src = normalizeUrl(value);
              update((d) => ({
                ...d,
                coverInput: value,
                cover: src ? { kind: "image", src, source: "url" } : value.trim() ? d.cover : { kind: "none" },
              }));
              clearError("cover");
            }}
            {...invalidProps(errors, "cover", attempt)}
          />
          <FieldError errors={errors} field="cover" />
          {broken && !errors.cover ? <p className="st-error">This image couldn’t be loaded. Check the address.</p> : null}
          {cover.kind === "image" && cover.source === "upload" ? (
            <p className="st-muted">
              Uploaded images stay on this device: they are too large to travel in a link. Paste an address or use the
              Cover Studio to share the cover too.
            </p>
          ) : (
            <p className="st-muted">Or drop an image file here.</p>
          )}
        </div>
      </div>
    </section>
  );
}
