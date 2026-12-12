"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type PointerEvent } from "react";
import type { ReleaseType } from "@/content/types";
import { startQuickStart } from "@/lib/quick-start";
import { SITE_NAME } from "@/lib/release";

type Ripple = { id: number; x: number; y: number; size: number };

const FORMATS: readonly { type: ReleaseType; label: string; hint: string; placeholder: string }[] = [
  { type: "music", label: "Music Release", hint: "Single, EP, or album", placeholder: "e.g. Midnight Echoes" },
  { type: "film", label: "Film Release", hint: "Short film or trailer", placeholder: "e.g. Neon Horizon" },
];

/** Whether a pointer is outside the dialog's card, on its backdrop. */
function onBackdrop(event: MouseEvent<HTMLDialogElement> | PointerEvent<HTMLDialogElement>) {
  const card = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX < card.left || event.clientX > card.right || event.clientY < card.top || event.clientY > card.bottom
  );
}

/**
 * "Open Studio" and its quick start: a dialog that asks for the format and a
 * working title, then opens the Studio with both filled in. Before the page's
 * script has loaded, or with a modifier key held, the button is a plain link to
 * the Studio.
 */
export function StudioQuickStart() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const pressedOnBackdrop = useRef(false);
  const nextRippleId = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [type, setType] = useState<ReleaseType>("music");
  const [title, setTitle] = useState("");
  // Hidden pages stay in the document, so ids and the radio group's name are unique per instance.
  const id = useId();
  const headingId = `${id}-heading`;
  const titleId = `${id}-title`;

  // When the router hides the home page, close the dialog (an open modal dialog
  // would leave the next page inert) and drop ripples that would replay on return.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      dialog?.close();
      setRipples([]);
    };
  }, []);

  function addRipple(event: MouseEvent<HTMLAnchorElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    // A click from the keyboard has no pointer position: ripple from the centre.
    const fromPointer = event.detail > 0;
    const x = (fromPointer ? event.clientX - rect.left : rect.width / 2) - size / 2;
    const y = (fromPointer ? event.clientY - rect.top : rect.height / 2) - size / 2;
    const rippleId = ++nextRippleId.current;
    setRipples((current) => [...current, { id: rippleId, x, y, size }]);
  }

  function openQuickStart(event: MouseEvent<HTMLAnchorElement>) {
    addRipple(event);
    // A modified click opens the Studio itself, in a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    titleRef.current?.focus();
  }

  function createDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startQuickStart(type, title);
    dialogRef.current?.close();
    setTitle("");
    router.push("/studio");
  }

  const placeholder = FORMATS.find((format) => format.type === type)?.placeholder;

  return (
    <>
      <Link href="/studio" aria-haspopup="dialog" className="home-cta" onClick={openQuickStart}>
        <span>Open Studio</span>
        <ArrowRight aria-hidden="true" className="home-cta-arrow" size={18} strokeWidth={2.5} />
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            aria-hidden="true"
            className="home-ripple"
            style={{ left: ripple.x, top: ripple.y, width: ripple.size, height: ripple.size }}
            onAnimationEnd={() => setRipples((current) => current.filter((item) => item.id !== ripple.id))}
          />
        ))}
      </Link>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        className="home-dialog"
        onPointerDown={(event) => {
          pressedOnBackdrop.current = onBackdrop(event);
        }}
        onClick={(event) => {
          // Pressing and releasing on the backdrop closes the dialog. A drag that
          // starts in a field and ends outside does not.
          if (event.target === event.currentTarget && pressedOnBackdrop.current && onBackdrop(event)) {
            event.currentTarget.close();
          }
        }}
      >
        <div className="home-dialog-body">
          <div className="home-dialog-header">
            <div>
              <p className="home-dialog-kicker">{SITE_NAME} Studio</p>
              <h2 id={headingId} className="home-dialog-title">
                Start your next release
              </h2>
            </div>
            <button
              type="button"
              className="home-dialog-close"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
            >
              <X aria-hidden="true" size={18} strokeWidth={2.25} />
            </button>
          </div>

          <form onSubmit={createDraft}>
            <fieldset className="home-type-grid">
              <legend className="sr-only">Release type</legend>
              {FORMATS.map((format) => (
                <label key={format.type} className="home-type-option">
                  <input
                    type="radio"
                    name={`${id}-format`}
                    value={format.type}
                    checked={type === format.type}
                    onChange={() => setType(format.type)}
                    className="home-type-input"
                  />
                  <span className="home-type-title">{format.label}</span>
                  <span className="home-type-hint">{format.hint}</span>
                </label>
              ))}
            </fieldset>

            <label htmlFor={titleId} className="home-field-label">
              Project title
            </label>
            <input
              ref={titleRef}
              id={titleId}
              className="home-field-input"
              type="text"
              maxLength={120}
              autoComplete="off"
              placeholder={placeholder}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />

            <button type="submit" className="home-dialog-submit">
              Create Release Draft
              <ArrowRight aria-hidden="true" size={17} strokeWidth={2.25} />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
