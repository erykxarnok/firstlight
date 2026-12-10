import type { Metadata, Viewport } from "next";
import { Archivo, Newsreader } from "next/font/google";
import { release } from "@/content/release";
import { getHeadline, getSiteUrl } from "@/lib/release";
import "./globals.css";

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const sans = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const headline = getHeadline(release);
const title = `${headline} | ${release.studio.name}`;

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title,
  description: release.logline,
  applicationName: release.studio.name,
  authors: [{ name: release.studio.legalName }],
  alternates: { canonical: "/" },
  openGraph:
    release.type === "film"
      ? {
          type: "video.movie",
          title: headline,
          description: release.logline,
          url: "/",
          siteName: release.studio.name,
          locale: "en_GB",
          releaseDate: release.releaseDate,
          directors: [release.creator.name],
        }
      : {
          type: "music.song",
          title: headline,
          description: release.logline,
          url: "/",
          siteName: release.studio.name,
          locale: "en_GB",
        },
  twitter: {
    card: "summary_large_image",
    title: headline,
    description: release.logline,
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0b0a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
