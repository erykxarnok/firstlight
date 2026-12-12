import type { ReleaseType } from "@/content/types";

/**
 * The home page's quick start hands the Studio a format and a title. It travels
 * in memory, not in the URL: the navigation is client-side, so both pages share
 * this module. A full page load starts with none, which is the blank Studio the
 * server renders.
 */
export interface QuickStart {
  /** Tells one quick start from the next, even with the same title. */
  id: number;
  type: ReleaseType;
  title: string;
}

let pending: QuickStart | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function startQuickStart(type: ReleaseType, title: string) {
  pending = { id: ++lastId, type, title: title.trim().slice(0, 120) };
  notify();
}

/** The Studio calls this once it has taken the quick start in. */
export function finishQuickStart(id: number) {
  if (pending?.id !== id) return;
  pending = null;
  notify();
}

// For useSyncExternalStore.
export function subscribeQuickStart(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getQuickStart = () => pending;
export const getServerQuickStart = () => null;

/**
 * The Studio's confirmation. `draftFormat` is the format of a draft the Studio
 * already holds (and keeps); leave it out for a Studio that starts blank.
 */
export function quickStartMessage({ type, title }: QuickStart, draftFormat?: ReleaseType) {
  const format = type === "film" ? "short film" : "music release";
  if (!draftFormat) return title ? `Started “${title}”` : `Started a new ${format}`;
  if (title) return `Now working on “${title}”`;
  return draftFormat === type ? "Your draft is still here" : `Switched to a ${format}`;
}
