import type { PlatformKey } from "@/content/types";

/** Simple line icons for the Listen & Watch rows. Decorative only. */
export function PlatformIcon({ platform }: { platform: PlatformKey }) {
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
      className="size-4"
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
  youtube: <polygon points="6 4 20 12 6 20 6 4" />,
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
