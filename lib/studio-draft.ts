import { restoreStudio, type StudioState } from "./studio-model";

/**
 * The Studio's drafts, kept in this browser so a refresh or a visit to the
 * home page loses nothing. Read through useSyncExternalStore: the server has
 * no drafts, and the browser reads them once the page has hydrated.
 */

const KEY = "firstlight_studio_v1";

let cachedRaw: string | null | undefined;
let cachedState: StudioState | null = null;

function readRaw() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The saved Studio, or null. The same object while the saved text is unchanged. */
export function getSavedStudio() {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedState = raw ? restoreStudio(JSON.parse(raw)) : null;
    } catch {
      cachedState = null;
    }
  }
  return cachedState;
}

/** On the server, and while hydrating: not read yet. */
export const getServerSavedStudio = () => undefined;

/** Drafts are read once; later saves come from the Studio itself. */
export const subscribeSavedStudio = () => () => {};

/**
 * Saves the drafts. An uploaded cover can be too big for the browser's
 * storage; then the drafts are saved without it.
 */
export function saveStudio(state: StudioState) {
  const attempt = (value: StudioState) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };
  if (attempt(state)) return true;
  const withoutUploads: StudioState = {
    ...state,
    drafts: {
      music: { ...state.drafts.music, cover: state.drafts.music.cover.kind === "image" && state.drafts.music.cover.source === "upload" ? { kind: "none" } : state.drafts.music.cover },
      film: { ...state.drafts.film, cover: state.drafts.film.cover.kind === "image" && state.drafts.film.cover.source === "upload" ? { kind: "none" } : state.drafts.film.cover },
    },
  };
  return attempt(withoutUploads);
}
