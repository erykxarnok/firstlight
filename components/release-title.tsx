import { splitTitle } from "@/lib/release";

type ReleaseTitleProps = {
  title: string;
  emphasis?: string;
  /** Put a closing emphasis on its own line. */
  breakBeforeEmphasis?: boolean;
};

/** The release title with its emphasised phrase set in italics. */
export function ReleaseTitle({ title, emphasis, breakBeforeEmphasis = false }: ReleaseTitleProps) {
  const parts = splitTitle(title, emphasis);
  if (!parts.emphasis) return <>{title}</>;

  const ownLine = breakBeforeEmphasis && parts.after === "";

  // The space before <br> keeps the plain-text title intact ("All the Blue Hills").
  return (
    <>
      {parts.before}
      {ownLine ? <br /> : null}
      <em className="italic">{parts.emphasis}</em>
      {parts.after}
    </>
  );
}
