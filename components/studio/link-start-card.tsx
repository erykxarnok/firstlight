"use client";

import { Check, LoaderCircle, Undo2, WandSparkles } from "lucide-react";
import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import type { ReleaseType } from "@/content/types";
import { identify } from "@/lib/link-identify";
import type { LookupResult } from "@/lib/link-lookup";
import { applyLookup } from "@/lib/studio-autofill";
import type { Draft } from "@/lib/studio-model";
import { CardHead } from "./studio-fields";

type Props = {
  format: ReleaseType;
  drafts: Record<ReleaseType, Draft>;
  switchFormat: (format: ReleaseType) => void;
  update: (change: (draft: Draft) => Draft) => void;
  clearErrors: () => void;
  notify: (message: string) => void;
};

type Status =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "error"; message: string }
  | { kind: "done"; source: string; filled: string[]; kept: string[]; undo: { format: ReleaseType; draft: Draft } };

const SERVICES = "Spotify, Apple Music, SoundCloud, YouTube, YouTube Music, Vimeo, IMDb or Letterboxd";

/** "Start from a link": paste a song or film link and the Studio fills in what that service shares. */
export function LinkStartCard({ format, drafts, switchFormat, update, clearErrors, notify }: Props) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const latest = useRef({ format, drafts });
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    latest.current = { format, drafts };
  }, [format, drafts]);
  useEffect(() => () => request.current?.abort(), []);

  async function fill(link: string) {
    const url = link.trim();
    if (!url) {
      setStatus({ kind: "error", message: `Paste a link from ${SERVICES}.` });
      return;
    }
    if (!identify(url)) {
      setStatus({ kind: "error", message: `That isn’t a song, album, video or film link we can read. Try ${SERVICES}.` });
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus({ kind: "busy" });
    try {
      const response = await fetch(`/api/lookup?url=${encodeURIComponent(url)}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      const body = (await response.json().catch(() => null)) as
        | { ok: true; result: LookupResult }
        | { ok: false; error: string }
        | null;
      if (!body || !body.ok) {
        setStatus({ kind: "error", message: body?.error ?? "Couldn’t read that link. Fill the details in yourself." });
        return;
      }
      const result = body.result;
      const target = result.format ?? latest.current.format;
      const before = latest.current.drafts[target];
      const outcome = applyLookup(before, result, target);
      if (target !== latest.current.format) switchFormat(target);
      update(() => outcome.draft);
      clearErrors();
      setStatus({ kind: "done", source: result.source, filled: outcome.filled, kept: outcome.kept, undo: { format: target, draft: before } });
      const formatNote = target !== format ? ` Switched to ${target === "music" ? "Song" : "Film"}.` : "";
      notify(
        outcome.filled.length
          ? `Filled from ${result.source}.${formatNote} Check it and add the rest`
          : `Nothing new from ${result.source}: your details were kept`,
      );
    } catch (error) {
      if (controller.signal.aborted && request.current !== controller) return;
      setStatus({
        kind: "error",
        message: (error as Error).name === "AbortError" ? "Stopped." : "Couldn’t reach the lookup. Check your connection and try again.",
      });
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  function undo() {
    if (status.kind !== "done") return;
    const { format: target, draft } = status.undo;
    if (target !== latest.current.format) switchFormat(target);
    update(() => draft);
    setStatus({ kind: "idle" });
    notify("Autofill undone");
  }

  function onSubmit(event: FormEvent | KeyboardEvent) {
    event.preventDefault();
    void fill(value);
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    // A pasted link that is clearly one we read starts the lookup straight away.
    const pasted = event.clipboardData.getData("text").trim();
    if (pasted && !value.trim() && identify(pasted)) {
      event.preventDefault();
      setValue(pasted);
      void fill(pasted);
    }
  }

  const busy = status.kind === "busy";

  return (
    <section className="st-card st-autofill" aria-labelledby="studio-autofill-heading">
      <CardHead id="studio-autofill-heading" aside={<span className="st-autofill-optional">Optional</span>}>
        Start from a link
      </CardHead>
      <p id="studio-autofill-hint" className="st-autofill-hint">
        Paste a song, album, video or film link. We fill in what the service shares publicly. Your own entries are never
        replaced, and you can change or add anything after.
      </p>
      <div className="st-autofill-row">
        <label htmlFor="studio-autofill" className="sr-only">
          Song or film link
        </label>
        <input
          id="studio-autofill"
          className="st-input"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://open.spotify.com/track/…"
          aria-describedby="studio-autofill-hint"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (status.kind === "error") setStatus({ kind: "idle" });
          }}
          onPaste={onPaste}
          // The box sits inside the release form: Enter looks the link up instead of publishing.
          onKeyDown={(event) => {
            if (event.key === "Enter") onSubmit(event);
          }}
        />
        <button type="button" className="st-autofill-go" onClick={onSubmit} disabled={busy} aria-busy={busy || undefined}>
          {busy ? (
            <LoaderCircle aria-hidden="true" className="st-autofill-spin size-4 shrink-0" />
          ) : (
            <WandSparkles aria-hidden="true" className="size-4 shrink-0" />
          )}
          {busy ? "Reading…" : "Fill details"}
        </button>
      </div>

      <div aria-live="polite" className="st-autofill-status">
        {status.kind === "error" ? (
          <p className="st-error" role="alert">
            {status.message}
          </p>
        ) : null}
        {status.kind === "done" ? (
          <div className="st-autofill-done">
            <p className="st-autofill-result">
              <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />
              <span>
                {status.filled.length ? (
                  <>
                    From {status.source}: <strong>{status.filled.join(", ")}</strong>
                  </>
                ) : (
                  <>Nothing new from {status.source}</>
                )}
                {status.kept.length ? <span className="st-autofill-kept"> · Kept yours: {status.kept.join(", ")}</span> : null}
              </span>
            </p>
            <p className="st-autofill-next">Check the details below and add anything missing.</p>
            {status.filled.length ? (
              <button type="button" className="st-autofill-undo" onClick={undo}>
                <Undo2 aria-hidden="true" className="size-3.5 shrink-0" />
                Undo
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
