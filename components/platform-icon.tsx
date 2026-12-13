import type { PlatformKey } from "@/content/types";

/** Simple line icons for platform links. Decorative only. */
export function PlatformIcon({ platform, className = "size-4" }: { platform: PlatformKey; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {PATHS[platform]}
    </svg>
  );
}

const PATHS: Record<PlatformKey, React.ReactNode> = {
  spotify: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14.5c2.5-1 5.5-1 8 0M7.5 11.5c3-1.2 6.5-1.2 9.5 0M8.5 8.5c2.5-.8 5.5-.8 8 0" />
    </>
  ),
  apple: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  ytmusic: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none" />
    </>
  ),
  soundcloud: <path d="M4 15.5a3 3 0 0 1 2.2-2.9A4.5 4.5 0 0 1 15 11a3.5 3.5 0 0 1 5 3.2 2.8 2.8 0 0 1-2.5 2.8h-11A2.5 2.5 0 0 1 4 15.5Z" />,
  vimeo: (
    <path d="M3 8.5c2-1.5 3.8-1.5 4.4 1.2l1.6 6.2c.5 1.8 1.5 2.3 2.8 1.2 2.5-2.1 5.6-6.2 6.8-9.2.6-1.5-.3-2.6-1.8-2.2-1.4.4-2.4 1.4-2.8 2.6" />
  ),
  letterboxd: (
    <>
      <circle cx="6.5" cy="12" r="3" />
      <circle cx="12" cy="12" r="3" />
      <circle cx="17.5" cy="12" r="3" />
    </>
  ),
  imdb: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M7 10v4M10 14v-4l2 2 2-2v4M17 10v4" />
    </>
  ),
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  website: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
};
