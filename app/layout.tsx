import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk, Syne, Unbounded } from "next/font/google";
import { BackgroundLines } from "@/components/background-lines";
import { getSiteUrl, SITE_NAME } from "@/lib/release";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-grotesk",
  display: "swap",
});

// The display type of the home page and the Studio: the serif for "spotlight"
// and "release", and the FIRST (Syne) and LIGHT (Unbounded) of the wordmark.
// Not preloaded: the release pages don't use them all, so each page fetches
// what it uses, while it fades in.
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  preload: false,
});

const syne = Syne({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
  preload: false,
});

const unbounded = Unbounded({
  weight: "200",
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
  preload: false,
});

// The Studio's and release pages' small uppercase labels, counters and links.
const jetbrains = JetBrains_Mono({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

const tagline = "Your work deserves a spotlight";
const description = "Share your release, your story, and everything around it — in one beautiful place.";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: `${SITE_NAME} — ${tagline}`,
    template: `%s | ${SITE_NAME}`,
  },
  description,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${tagline}`,
    description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#d4e4c8",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: the router turns smooth scrolling off while it changes pages.
    <html
      lang="en"
      className={`${jakarta.variable} ${grotesk.variable} ${instrumentSerif.variable} ${syne.variable} ${unbounded.variable} ${jetbrains.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <BackgroundLines />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
