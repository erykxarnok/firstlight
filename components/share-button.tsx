"use client";

import { copyToClipboard } from "@/lib/clipboard";
import { useToast } from "./toast";

type ShareButtonProps = {
  title: string;
  text: string;
  /** Path to share, e.g. "/r/my-song#z=…". */
  path: string;
  className?: string;
};

/**
 * Opens the native share sheet where the browser has one, otherwise copies
 * the link and confirms it with a toast.
 */
export function ShareButton({ title, text, path, className = "btn-pill btn-pill-dark" }: ShareButtonProps) {
  const toast = useToast();

  async function handleShare() {
    const url = new URL(path, window.location.origin).toString();
    const data: ShareData = { title, text, url };

    if (
      typeof navigator.share === "function" &&
      (typeof navigator.canShare !== "function" || navigator.canShare(data))
    ) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        // The visitor closed the share sheet.
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Anything else (blocked, no share target): copy instead.
      }
    }

    if (await copyToClipboard(url)) {
      toast.show("Link copied to clipboard");
    } else {
      window.prompt("Copy this link to share it:", url);
    }
  }

  return (
    <>
      <button type="button" onClick={handleShare} className={className}>
        Share
      </button>
      {toast.element}
    </>
  );
}
