"use client";

import { FORMAT_PLATFORMS, PLATFORMS } from "@/content/types";
import { LINK_PLACEHOLDERS } from "@/lib/studio-model";
import { PlatformIcon } from "../platform-icon";
import { CardHead, FieldError, FIELD_IDS, invalidProps, type CardProps } from "./studio-fields";

export function LinksCard({ format, draft, update, errors, clearError, attempt }: CardProps) {
  return (
    <section className="st-card" aria-labelledby="studio-links-heading">
      <CardHead id="studio-links-heading">{format === "music" ? "Listen & Connect" : "Watch & Connect"}</CardHead>
      <div className="st-links">
        {FORMAT_PLATFORMS[format].map((key) => {
          const label = PLATFORMS.find((p) => p.key === key)!.label;
          const value = draft.links[key] ?? "";
          const field = `link-${key}` as const;
          return (
            <div key={key} className="st-field">
              <label htmlFor={FIELD_IDS[field]} className="st-label">
                {label}
              </label>
              <div className="st-link-wrap" data-filled={value.trim() ? true : undefined}>
                <span className="st-link-icon">
                  <PlatformIcon platform={key} className="size-[17px]" />
                </span>
                <input
                  id={FIELD_IDS[field]}
                  className="st-input"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  placeholder={LINK_PLACEHOLDERS[key]}
                  value={value}
                  onChange={(event) => {
                    const link = event.target.value;
                    update((d) => ({ ...d, links: { ...d.links, [key]: link } }));
                    clearError(field);
                  }}
                  {...invalidProps(errors, field, attempt)}
                />
                <span className="st-link-dot" aria-hidden="true" />
              </div>
              <FieldError errors={errors} field={field} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
