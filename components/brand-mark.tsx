import Link from "next/link";
import { SITE_NAME } from "@/lib/release";

type BrandMarkProps = {
  /** "bar" for top bars, "small" for footers. */
  size?: "bar" | "small";
  className?: string;
};

/**
 * The FIRSTLIGHT wordmark as the home page draws it: a heavy, spaced FIRST in Syne,
 * a thin, wide LIGHT in Unbounded with first light passing over it now and then,
 * and a lime beam underneath. It links home.
 */
export function BrandMark({ size = "bar", className }: BrandMarkProps) {
  return (
    <Link
      href="/"
      className={`fl-mark fl-mark-${size}${className ? ` ${className}` : ""}`}
      aria-label={`${SITE_NAME} home`}
    >
      <span className="fl-mark-first">First</span>
      <span className="fl-mark-light">Light</span>
      <span aria-hidden="true" className="fl-mark-beam" />
    </Link>
  );
}
