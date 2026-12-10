"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ShareButtonProps = {
  title: string;
  text: string;
  className?: string;
};

const CONFIRMATION_MS = 2600;
const CONFIRMATION = "Link copied to clipboard";

/**
 * Opens the native share sheet where the browser supports it, otherwise
 * copies the page link and confirms it on screen and to screen readers.
 */
export function ShareButton({ title, text, className = "" }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function confirmCopy() {
    window.clearTimeout(timer.current);
    // Reset first so a second copy is announced again.
    setCopied(false);
    window.requestAnimationFrame(() => {
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), CONFIRMATION_MS);
    });
  }

  async function handleShare() {
    const { origin, pathname } = window.location;
    const url = `${origin}${pathname}`;
    const data: ShareData = { title, text, url };

    if (
      typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(data))
    ) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        // The visitor dismissed the share sheet.
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Anything else (blocked, no share target): fall back to copying.
      }
    }

    if (await copyToClipboard(url)) {
      confirmCopy();
    } else {
      window.prompt("Copy this link to share it:", url);
    }
  }

  const Icon = copied ? Check : Share2;

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className={`caps inline-flex h-10 items-center gap-2.5 border border-line px-3 text-bone transition-colors duration-300 hover:border-line-strong hover:bg-bone/5 sm:px-4 ${className}`}
      >
        <Icon
          aria-hidden="true"
          className={`size-4 shrink-0 transition-colors ${copied ? "text-accent" : ""}`}
          strokeWidth={1.5}
        />
        <span className="sr-only sm:not-sr-only">{copied ? "Copied" : "Share"}</span>
      </button>

      <p role="status" className="sr-only">
        {copied ? CONFIRMATION : ""}
      </p>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-70 flex justify-center px-5"
      >
        <p
          data-visible={copied || undefined}
          className="flex translate-y-3 items-center gap-3 border border-line-strong bg-ink-raised/95 px-5 py-3 text-sm text-bone opacity-0 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.85)] backdrop-blur-md transition duration-500 ease-cinematic data-visible:translate-y-0 data-visible:opacity-100"
        >
          <Check className="size-4 text-accent" strokeWidth={1.75} />
          {CONFIRMATION}
        </p>
      </div>
    </>
  );
}

async function copyToClipboard(value: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Permission denied or no user activation: try the legacy path below.
  }

  try {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  } catch {
    return false;
  }
}
