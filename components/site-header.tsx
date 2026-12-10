import type { Release } from "@/content/types";
import { getHeadline, getTypeCopy } from "@/lib/release";
import { HeaderFrame } from "./header-frame";
import { MobileMenu, type NavLink } from "./mobile-menu";
import { ShareButton } from "./share-button";
import { Wordmark } from "./wordmark";

export function SiteHeader({ release }: { release: Release }) {
  const copy = getTypeCopy(release.type);
  const headline = getHeadline(release);

  const primary: NavLink[] = [
    { href: "#about", label: "About" },
    { href: "#credits", label: "Credits" },
  ];
  const sections: NavLink[] = [
    { href: "#trailer", label: copy.mediaShort },
    ...primary,
    { href: "#listen", label: "Listen & Watch" },
  ];

  return (
    <HeaderFrame>
      <div className="shell flex h-16 items-center justify-between gap-6 md:h-18">
        <a
          href="#top"
          aria-label={`${release.studio.name} — back to top`}
          className="-m-2 p-2 text-[0.8125rem] text-bone md:text-sm"
        >
          <Wordmark name={release.studio.name} />
        </a>

        <div className="flex items-center gap-2 md:gap-10">
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-9">
              {primary.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="caps relative py-2 text-muted transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-500 after:ease-cinematic hover:text-bone hover:after:scale-x-100"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ShareButton title={headline} text={release.logline} />
          <MobileMenu links={sections} studioName={release.studio.name} footnote={headline} />
        </div>
      </div>
    </HeaderFrame>
  );
}
