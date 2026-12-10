type WordmarkProps = {
  name: string;
  className?: string;
};

/**
 * The FIRSTLIGHT wordmark: a sun breaking the horizon, then the name in
 * expanded capitals. Pure type and geometry, so it stays crisp at any size.
 */
export function Wordmark({ name, className = "" }: WordmarkProps) {
  return (
    <span className={`inline-flex items-center gap-[0.9em] ${className}`}>
      <SunriseMark className="h-[0.95em] w-auto shrink-0" />
      {/* Negative margin cancels the tracking after the final letter. */}
      <span className="wordmark-type mr-[-0.32em] leading-none">{name}</span>
    </span>
  );
}

export function SunriseMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 14"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M6 11.5a7 7 0 0 1 14 0Z" className="fill-accent" />
      <rect x="0" y="12.5" width="26" height="1.5" className="fill-current" />
    </svg>
  );
}
