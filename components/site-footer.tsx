import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SITE_NAME } from "@/lib/release";

export function SiteFooter() {
  return (
    <footer className="flex flex-col items-center gap-1.5 pt-6 text-center">
      <p className="wordmark">{SITE_NAME}</p>
      <p className="text-[13px] font-medium text-forest-muted">Built for independent music &amp; film releases.</p>
      <Link
        href="/studio"
        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-bold underline underline-offset-4 decoration-forest/40 hover:decoration-forest"
      >
        Create a release page
        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.25} />
      </Link>
    </footer>
  );
}
