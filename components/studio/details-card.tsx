"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Sparkles, X } from "lucide-react";
import { useId, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import {
  ASPECT_RATIOS,
  FORMAT_CONFIG,
  MAX_GENRES,
  filledDetails,
  newRowId,
  type Draft,
} from "@/lib/studio-model";
import { CardHead, Choice, Field, FieldError, FIELD_IDS, cleanTag, invalidProps, type CardProps } from "./studio-fields";

const noSubscribe = () => () => {};
/** "December 2026": read in the browser, so it is never a stale build-time month. */
const currentMonth = () => new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export function DetailsCard(props: CardProps) {
  const { format, draft, update, errors, clearError, attempt } = props;
  const music = format === "music";
  const config = FORMAT_CONFIG[format];
  const drawerId = useId();
  const filled = filledDetails(format, draft);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => update((d) => ({ ...d, [key]: value }));

  return (
    <section className="st-card" aria-labelledby="studio-details-heading">
      <CardHead id="studio-details-heading">Core Details</CardHead>
      <div className="st-stack">
        <Field id={FIELD_IDS.title} label={music ? "Song Title" : "Film Title"} required after={<FieldError errors={errors} field="title" />}>
          <input
            id={FIELD_IDS.title}
            className="st-input"
            type="text"
            required
            maxLength={120}
            autoComplete="off"
            placeholder={music ? "Enter song title" : "Enter film title"}
            value={draft.title}
            onChange={(event) => {
              const title = event.target.value;
              update((d) => ({ ...d, title, sample: false }));
              clearError("title");
            }}
            {...invalidProps(errors, "title", attempt)}
          />
        </Field>

        <Field id={FIELD_IDS.creator} label={music ? "Artist" : "Director"} required after={<FieldError errors={errors} field="creator" />}>
          <input
            id={FIELD_IDS.creator}
            className="st-input"
            type="text"
            required
            maxLength={120}
            autoComplete="off"
            placeholder={music ? "Enter artist name" : "Enter director name"}
            value={draft.creator}
            onChange={(event) => {
              const creator = event.target.value;
              update((d) => ({ ...d, creator, sample: false }));
              clearError("creator");
            }}
            {...invalidProps(errors, "creator", attempt)}
          />
        </Field>

        <Choice
          label={music ? "Release Type" : "Film Type"}
          visibleLabel
          name={`studio-kind-${format}`}
          options={config.kinds}
          value={draft.kind as (typeof config.kinds)[number]}
          onChange={(kind) => set("kind", kind)}
        />

        {music ? (
          <ReleaseDate value={draft.date} onChange={(date) => set("date", date)} />
        ) : (
          <div className="st-two-col">
            <Field id="studio-year" label="Release Year">
              <input
                id="studio-year"
                className="st-input"
                type="text"
                inputMode="numeric"
                maxLength={20}
                autoComplete="off"
                placeholder="Year"
                value={draft.date}
                onChange={(event) => set("date", event.target.value)}
              />
            </Field>
            <Field id="studio-runtime" label="Runtime">
              <input
                id="studio-runtime"
                className="st-input"
                type="text"
                inputMode="numeric"
                maxLength={20}
                autoComplete="off"
                placeholder="Minutes"
                value={draft.runtime}
                onChange={(event) => set("runtime", event.target.value)}
              />
            </Field>
          </div>
        )}

        <Field
          id="studio-description"
          label={music ? "Liner Note" : "Logline"}
          counter={`${draft.description.length} / ${music ? 220 : 160}`}
        >
          <textarea
            id="studio-description"
            className="st-input st-textarea"
            maxLength={music ? 220 : 160}
            placeholder={
              music
                ? "The story, mood, or moment behind this song..."
                : "One sharp sentence describing the story without spoiling it..."
            }
            value={draft.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </Field>

        <Genres {...props} />

        <div>
          <button
            type="button"
            className="st-drawer-toggle"
            aria-expanded={draft.detailsOpen}
            aria-controls={drawerId}
            onClick={() => set("detailsOpen", !draft.detailsOpen)}
          >
            <span>
              <span className="st-drawer-title">{draft.detailsOpen ? "Hide optional details" : "Add optional details"}</span>
              <span className="st-drawer-hint">
                {music ? "Lyric highlight, tracklist, duration & label" : "Director’s note, selections & tech specs"}
              </span>
            </span>
            <span className="st-drawer-meta">
              {filled ? <span>{filled} filled</span> : null}
              <ChevronDown aria-hidden="true" className="st-drawer-chevron" strokeWidth={2} />
            </span>
          </button>

          <div id={drawerId} className="st-drawer" hidden={!draft.detailsOpen}>
            {music ? <MusicDetails {...props} /> : <FilmDetails {...props} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function ReleaseDate({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const month = useSyncExternalStore(noSubscribe, currentMonth, () => "");
  const quick = ["Out Now", month, "Upcoming"].filter(Boolean);
  return (
    <Field id="studio-date" label="Release Date">
      <input
        id="studio-date"
        className="st-input"
        type="text"
        maxLength={60}
        autoComplete="off"
        placeholder="Month & year"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="st-chips" role="group" aria-label="Quick dates">
        {quick.map((option) => (
          <button
            key={option}
            type="button"
            className="st-chip"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </Field>
  );
}

function Genres({ format, draft, update, notify }: CardProps) {
  const [custom, setCustom] = useState("");
  const presets: readonly string[] = FORMAT_CONFIG[format].genres;
  const customTags = draft.genres.filter((genre) => !presets.includes(genre));
  const heading = format === "music" ? "Genre & Sound" : "Genre & Tone";

  function toggle(genre: string) {
    if (draft.genres.includes(genre)) {
      update((d) => ({ ...d, genres: d.genres.filter((g) => g !== genre) }));
    } else if (draft.genres.length >= MAX_GENRES) {
      notify(`Up to ${MAX_GENRES} tags. Remove one first`);
    } else {
      update((d) => ({ ...d, genres: [...d.genres, genre] }));
    }
  }

  function addCustom() {
    const tag = cleanTag(custom);
    if (!tag) return;
    const existing = draft.genres.find((g) => g.toLowerCase() === tag.toLowerCase());
    if (!existing) {
      if (draft.genres.length >= MAX_GENRES) {
        notify(`Up to ${MAX_GENRES} tags. Remove one first`);
        return;
      }
      update((d) => ({ ...d, genres: [...d.genres, presets.find((p) => p.toLowerCase() === tag.toLowerCase()) ?? tag] }));
    }
    setCustom("");
  }

  return (
    <div className="st-field" role="group" aria-labelledby="studio-genres-label">
      <div className="st-label-row">
        <span id="studio-genres-label" className="st-label">
          {heading}
        </span>
        <span className="st-counter">
          {draft.genres.length} / {MAX_GENRES}
        </span>
      </div>
      <div className="st-chips">
        {presets.map((genre) => (
          <button
            key={genre}
            type="button"
            className="st-chip"
            aria-pressed={draft.genres.includes(genre)}
            onClick={() => toggle(genre)}
          >
            {genre}
          </button>
        ))}
        {customTags.map((genre) => (
          <button
            key={genre}
            type="button"
            className="st-chip"
            aria-pressed="true"
            aria-label={`Remove tag ${genre}`}
            onClick={() => toggle(genre)}
          >
            {genre}
            <X aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
          </button>
        ))}
      </div>
      <div className="st-add-row">
        <label htmlFor="studio-custom-tag" className="sr-only">
          Custom tag
        </label>
        <input
          id="studio-custom-tag"
          className="st-input st-input-sm"
          type="text"
          maxLength={24}
          autoComplete="off"
          placeholder="Custom tag"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => onEnter(event, addCustom)}
        />
        <button type="button" className="st-btn st-btn-light st-btn-sm" onClick={addCustom}>
          <Plus aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
          Add
        </button>
      </div>
    </div>
  );
}

function MusicDetails({ draft, update }: CardProps) {
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => update((d) => ({ ...d, [key]: value }));
  const tracks = draft.tracks;

  const focusSoon = (id: string) => window.requestAnimationFrame(() => document.getElementById(id)?.focus());

  function addTrack() {
    const id = newRowId();
    update((d) => ({ ...d, tracks: [...d.tracks, { id, title: "", duration: "" }] }));
    focusSoon(`studio-track-${id}`);
  }

  function move(index: number, by: -1 | 1) {
    const target = index + by;
    if (target < 0 || target >= tracks.length) return;
    const moved = tracks[index];
    update((d) => {
      const next = [...d.tracks];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...d, tracks: next };
    });
    // Keep focus on the moved track; at either end, on the button still usable.
    const atEdge = by === -1 ? target === 0 : target === tracks.length - 1;
    focusSoon(`studio-track-${moved.id}-${atEdge ? (by === -1 ? "down" : "up") : by === -1 ? "up" : "down"}`);
  }

  function remove(id: number) {
    update((d) => ({ ...d, tracks: d.tracks.filter((t) => t.id !== id) }));
    focusSoon("studio-add-track");
  }

  function edit(id: number, field: "title" | "duration", value: string) {
    update((d) => ({ ...d, tracks: d.tracks.map((t) => (t.id === id ? { ...t, [field]: value } : t)) }));
  }

  return (
    <>
      <Field id="studio-highlight" label="Lyric Highlight" counter={`${draft.highlight.length} / 160`}>
        <textarea
          id="studio-highlight"
          className="st-input st-textarea st-textarea-sm"
          maxLength={160}
          placeholder="One standout line worth spotlighting..."
          value={draft.highlight}
          onChange={(event) => set("highlight", event.target.value)}
        />
      </Field>

      <div className="st-field" role="group" aria-labelledby="studio-tracks-label">
        <div className="st-label-row">
          <span id="studio-tracks-label" className="st-label">
            Tracklist
          </span>
          <button id="studio-add-track" type="button" className="st-chip" onClick={addTrack} disabled={tracks.length >= 30}>
            <Plus aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Add Track
          </button>
        </div>
        {tracks.length ? (
          <ol className="st-tracks">
            {tracks.map((track, index) => (
              <li key={track.id} className="st-track">
                <span className="st-track-num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <input
                  id={`studio-track-${track.id}`}
                  className="st-input st-input-sm"
                  type="text"
                  maxLength={120}
                  autoComplete="off"
                  aria-label={`Track ${index + 1} title`}
                  placeholder="Track title"
                  value={track.title}
                  onChange={(event) => edit(track.id, "title", event.target.value)}
                />
                <input
                  className="st-input st-input-sm"
                  type="text"
                  maxLength={12}
                  autoComplete="off"
                  aria-label={`Track ${index + 1} duration`}
                  placeholder="mm:ss"
                  value={track.duration}
                  onChange={(event) => edit(track.id, "duration", event.target.value)}
                />
                <span className="st-track-actions">
                  <button
                    id={`studio-track-${track.id}-up`}
                    type="button"
                    className="st-icon-btn"
                    aria-label={`Move track ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
                  </button>
                  <button
                    id={`studio-track-${track.id}-down`}
                    type="button"
                    className="st-icon-btn"
                    aria-label={`Move track ${index + 1} down`}
                    disabled={index === tracks.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
                  </button>
                  <button
                    type="button"
                    className="st-icon-btn st-icon-btn-danger"
                    aria-label={`Remove track ${index + 1}`}
                    onClick={() => remove(track.id)}
                  >
                    <X aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
                  </button>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="st-muted">No tracks added yet.</p>
        )}
      </div>

      <div className="st-two-col">
        <Field id="studio-duration" label="Duration">
          <input
            id="studio-duration"
            className="st-input"
            type="text"
            maxLength={12}
            autoComplete="off"
            placeholder="mm:ss"
            value={draft.duration}
            onChange={(event) => set("duration", event.target.value)}
          />
        </Field>
        <Field id="studio-label" label="Label">
          <input
            id="studio-label"
            className="st-input"
            type="text"
            maxLength={80}
            autoComplete="off"
            placeholder="Independent or label name"
            value={draft.label}
            onChange={(event) => set("label", event.target.value)}
          />
        </Field>
      </div>
    </>
  );
}

function FilmDetails({ draft, update }: CardProps) {
  const [laurel, setLaurel] = useState("");
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => update((d) => ({ ...d, [key]: value }));

  function addLaurel() {
    const value = cleanTag(laurel, 80);
    if (!value) return;
    if (!draft.laurels.some((l) => l.toLowerCase() === value.toLowerCase()) && draft.laurels.length < 8) {
      update((d) => ({ ...d, laurels: [...d.laurels, value] }));
    }
    setLaurel("");
  }

  return (
    <>
      <Field id="studio-note" label="Director’s Note" counter={`${draft.note.length} / 360`}>
        <textarea
          id="studio-note"
          className="st-input st-textarea"
          maxLength={360}
          placeholder="Why you made this film, or how it came together..."
          value={draft.note}
          onChange={(event) => set("note", event.target.value)}
        />
      </Field>

      <div className="st-field" role="group" aria-labelledby="studio-laurels-label">
        <span id="studio-laurels-label" className="st-label">
          Selections &amp; Laurels
        </span>
        <div className="st-add-row">
          <label htmlFor="studio-laurel" className="sr-only">
            Festival selection or award
          </label>
          <input
            id="studio-laurel"
            className="st-input st-input-sm"
            type="text"
            maxLength={80}
            autoComplete="off"
            placeholder="Festival selection or award"
            value={laurel}
            onChange={(event) => setLaurel(event.target.value)}
            onKeyDown={(event) => onEnter(event, addLaurel)}
          />
          <button type="button" className="st-btn st-btn-light st-btn-sm" onClick={addLaurel} disabled={draft.laurels.length >= 8}>
            <Plus aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Add
          </button>
        </div>
        {draft.laurels.length ? (
          <div className="st-chips">
            {draft.laurels.map((item) => (
              <button
                key={item}
                type="button"
                className="st-chip"
                aria-pressed="true"
                aria-label={`Remove ${item}`}
                onClick={() => update((d) => ({ ...d, laurels: d.laurels.filter((l) => l !== item) }))}
              >
                <Sparkles aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.25} />
                {item}
                <X aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <Choice
        label="Aspect Ratio"
        visibleLabel
        name="studio-aspect"
        options={ASPECT_RATIOS}
        value={(ASPECT_RATIOS.find((a) => a === draft.aspectRatio) ?? ASPECT_RATIOS[0])}
        onChange={(aspectRatio) => set("aspectRatio", aspectRatio)}
      />

      <div className="st-two-col">
        <Field id="studio-language" label="Language">
          <input
            id="studio-language"
            className="st-input"
            type="text"
            maxLength={60}
            autoComplete="off"
            placeholder="Primary language"
            value={draft.language}
            onChange={(event) => set("language", event.target.value)}
          />
        </Field>
        <Field id="studio-company" label="Production Studio">
          <input
            id="studio-company"
            className="st-input"
            type="text"
            maxLength={80}
            autoComplete="off"
            placeholder="Studio or collective"
            value={draft.studio}
            onChange={(event) => set("studio", event.target.value)}
          />
        </Field>
      </div>

      <Field id="studio-pipeline" label="Camera / Pipeline">
        <input
          id="studio-pipeline"
          className="st-input"
          type="text"
          maxLength={120}
          autoComplete="off"
          placeholder="Camera, format, or production pipeline"
          value={draft.pipeline}
          onChange={(event) => set("pipeline", event.target.value)}
        />
      </Field>
    </>
  );
}

/** Enter in a small "add" field adds the item instead of submitting the form. */
function onEnter(event: KeyboardEvent<HTMLInputElement>, action: () => void) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  action();
}
