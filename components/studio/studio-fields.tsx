"use client";

import type { ReactNode } from "react";
import type { PlatformKey, ReleaseType } from "@/content/types";
import type { Draft } from "@/lib/studio-model";

export type FieldKey = "title" | "creator" | "cover" | "video" | `link-${PlatformKey}`;
export type Errors = Partial<Record<FieldKey, string>>;

/** What every Studio card gets from the Studio. */
export interface CardProps {
  format: ReleaseType;
  draft: Draft;
  update: (change: (draft: Draft) => Draft) => void;
  errors: Errors;
  clearError: (key: FieldKey) => void;
  notify: (message: string) => void;
  /** Bumped on every failed publish, so invalid fields shake again. */
  attempt: number;
}

/** Field ids, in the order the form shows them; the first invalid one gets focus. */
export const FIELD_IDS: Record<FieldKey, string> = {
  title: "studio-title",
  creator: "studio-creator",
  cover: "studio-cover-url",
  video: "studio-video",
  "link-spotify": "studio-link-spotify",
  "link-apple": "studio-link-apple",
  "link-ytmusic": "studio-link-ytmusic",
  "link-youtube": "studio-link-youtube",
  "link-soundcloud": "studio-link-soundcloud",
  "link-vimeo": "studio-link-vimeo",
  "link-letterboxd": "studio-link-letterboxd",
  "link-imdb": "studio-link-imdb",
  "link-instagram": "studio-link-instagram",
  "link-website": "studio-link-website",
};

/** aria-invalid and the error's id, for a field that failed the publish check. */
export function invalidProps(errors: Errors, key: FieldKey, attempt: number) {
  return errors[key]
    ? { "aria-invalid": true, "aria-describedby": `${FIELD_IDS[key]}-error`, "data-shake": attempt % 2 }
    : {};
}

export function FieldError({ errors, field }: { errors: Errors; field: FieldKey }) {
  return errors[field] ? (
    <p id={`${FIELD_IDS[field]}-error`} className="st-error">
      {errors[field]}
    </p>
  ) : null;
}

type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  /** e.g. "12 / 220". */
  counter?: string;
  children: ReactNode;
  after?: ReactNode;
};

export function Field({ id, label, required, counter, children, after }: FieldProps) {
  return (
    <div className="st-field">
      <div className="st-label-row">
        <label htmlFor={id} className="st-label">
          {label}
          {required ? (
            // The input carries `required`, which screen readers announce; the star is visual.
            <span aria-hidden="true" className="st-req">
              {" "}
              *
            </span>
          ) : null}
        </label>
        {counter ? (
          <span className="st-counter" aria-hidden="true">
            {counter}
          </span>
        ) : null}
      </div>
      {children}
      {after}
    </div>
  );
}

/** A card's heading: a small uppercase label, with room for a control beside it. */
export function CardHead({ id, children, aside }: { id: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="st-card-head">
      <h2 id={id} className="st-kicker">
        {children}
      </h2>
      {aside}
    </div>
  );
}

type ChoiceProps<T extends string> = {
  /** The group's accessible name. */
  label: string;
  /** Shown as the group's visible heading; leave out to keep it for screen readers only. */
  visibleLabel?: boolean;
  name: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Visible text per option, when it differs from the value. */
  text?: (value: T) => string;
  variant?: "chip" | "segment";
};

/** One choice from a few: native radio buttons, drawn as chips or a segmented toggle. */
export function Choice<T extends string>({
  label,
  visibleLabel = false,
  name,
  options,
  value,
  onChange,
  text = (option) => option,
  variant = "chip",
}: ChoiceProps<T>) {
  return (
    <fieldset className={variant === "segment" ? "st-seg" : "st-field"}>
      <legend className={visibleLabel ? "st-label st-legend" : "sr-only"}>{label}</legend>
      <div className={variant === "segment" ? "st-seg-track" : "st-chips"}>
        {options.map((option) => (
          <label key={option} className={variant === "segment" ? "st-seg-option" : "st-chip"}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="st-choice-input"
            />
            <span>{text(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Trims a typed tag and keeps it short. */
export const cleanTag = (value: string, max = 24) => value.replace(/\s+/g, " ").trim().slice(0, max);
