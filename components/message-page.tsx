import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

type MessagePageProps = {
  /** The small label above the heading, for example "Error 404". */
  label: string;
  title: string;
  children: ReactNode;
  actions: { href: string; label: string; primary?: boolean }[];
};

/**
 * A short page with a message and a few ways onwards (the 404 page and a release
 * link that holds no release), in the same light look as the Studio and release pages.
 */
export function MessagePage({ label, title, children, actions }: MessagePageProps) {
  return (
    <div className="rv">
      <div className="rv-wash" aria-hidden="true" />
      <header className="rv-bar">
        <div className="rv-bar-inner">
          <Link href="/" className="rv-pill">
            <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
            Home
          </Link>
          <BrandMark />
          <span aria-hidden="true" />
        </div>
      </header>
      <main className="rv-main rv-message">
        <section className="rv-card rv-message-card">
          <div className="rv-badges">
            <span className="rv-format">{label}</span>
          </div>
          <h1 className="rv-title">{title}</h1>
          <div className="rv-description">{children}</div>
          <div className="rv-actions">
            {actions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`rv-btn ${action.primary ? "rv-btn-dark rv-btn-lg" : "rv-btn-light"}`}
              >
                {action.label}
                {action.primary ? (
                  <ArrowRight aria-hidden="true" className="rv-lime size-4 shrink-0" strokeWidth={2.25} />
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/** The light pages' footer: "Built with FIRSTLIGHT" and a way into the Studio. */
export function SiteFooter() {
  return (
    <footer className="rv-footer">
      <span className="rv-footer-built">
        Built with <BrandMark size="small" />
      </span>
      <Link href="/studio" className="rv-footer-link">
        Create a release page
        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
      </Link>
    </footer>
  );
}
