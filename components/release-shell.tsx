import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

type ReleaseShellProps = {
  children: ReactNode;
};

/** The release page's frame: a top bar holding the wordmark alone, in the Alabaster look. */
export function ReleaseShell({ children }: ReleaseShellProps) {
  return (
    <div className="rv">
      <div className="rv-wash" aria-hidden="true" />
      <header className="rv-bar">
        <div className="rv-bar-inner rv-bar-solo">
          <BrandMark />
        </div>
      </header>
      {children}
    </div>
  );
}
