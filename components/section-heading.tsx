import type { ReactNode } from "react";

type SectionHeadingProps = {
  id: string;
  index: string;
  children: ReactNode;
  /** Optional content aligned to the right of the heading row. */
  aside?: ReactNode;
};

/** Chapter-style heading: a hairline, a running number and a small capital label. */
export function SectionHeading({ id, index, children, aside }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line pt-5">
      <span aria-hidden="true" className="caps text-accent tabular-nums">
        {index}
      </span>
      <span aria-hidden="true" className="h-px w-6 bg-line-strong" />
      <h2 id={id} className="caps text-bone">
        {children}
      </h2>
      {aside ? <div className="ml-auto">{aside}</div> : null}
    </div>
  );
}
