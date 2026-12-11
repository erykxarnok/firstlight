import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/release";

// The social card for the home page and the Studio, drawn in the site's own
// palette and fonts. The sample release page uses its cover artwork instead.

export const alt = `${SITE_NAME} — Drop Your Next Release. One clean link for your new song or short film.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SAGE = "#d4e4c8";
const STONE = "#ecece6";
const FOREST = "#132215";
const MUTED = "#4c5e4f";
const LIME = "#b8ff1a";

const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

const [jakartaMedium, jakartaExtraBold, groteskSemiBold] = await Promise.all([
  fontFile("plus-jakarta-sans-latin-500-normal.woff"),
  fontFile("plus-jakarta-sans-latin-800-normal.woff"),
  fontFile("space-grotesk-latin-600-normal.woff"),
]);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 36,
          backgroundColor: SAGE,
          fontFamily: "Plus Jakarta Sans",
          color: FOREST,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            overflow: "hidden",
            borderRadius: 44,
            backgroundColor: STONE,
            border: "2px solid rgba(255,255,255,0.8)",
          }}
        >
          <div
            style={{
              width: 640,
              padding: "52px 56px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", fontSize: 22, fontWeight: 800, letterSpacing: "0.22em" }}>
              {SITE_NAME}
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  fontSize: 80,
                  fontWeight: 800,
                  lineHeight: 0.94,
                  letterSpacing: "-0.045em",
                }}
              >
                <div>Drop Your</div>
                <div>Next Release</div>
              </div>
              <div style={{ display: "flex", marginTop: 26, fontSize: 28, fontWeight: 500, color: MUTED }}>
                One clean link for your new song or short film.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", fontFamily: "Space Grotesk", fontSize: 22 }}>
              <div style={{ width: 12, height: 12, borderRadius: 12, backgroundColor: LIME, marginRight: 14 }} />
              Music · Short Film · One Link
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              position: "relative",
              backgroundImage: "radial-gradient(circle at 60% 50%, #d7ff64 0%, #b8ff1a 40%, #22451c 100%)",
            }}
          >
            <svg width="492" height="554" viewBox="0 0 492 554" style={{ position: "absolute", top: 0, left: 0 }}>
              <line x1="-20" y1="470" x2="520" y2="90" stroke={FOREST} strokeOpacity="0.2" strokeWidth="2" strokeDasharray="8 8" />
              <circle cx="330" cy="320" r="200" fill={FOREST} />
              <circle cx="330" cy="320" r="170" fill="none" stroke={LIME} strokeOpacity="0.22" strokeWidth="2" />
              <circle cx="330" cy="320" r="138" fill="none" stroke={LIME} strokeOpacity="0.18" strokeWidth="2" />
              <circle cx="330" cy="320" r="106" fill="none" stroke={LIME} strokeOpacity="0.28" strokeWidth="2" />
              <circle cx="330" cy="320" r="66" fill={LIME} />
              <circle cx="330" cy="320" r="19" fill={FOREST} />
              <circle cx="84" cy="112" r="46" fill={FOREST} fillOpacity="0.9" />
              <polygon points="74,93 106,112 74,131" fill={LIME} />
            </svg>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Plus Jakarta Sans", data: jakartaMedium, weight: 500, style: "normal" },
        { name: "Plus Jakarta Sans", data: jakartaExtraBold, weight: 800, style: "normal" },
        { name: "Space Grotesk", data: groteskSemiBold, weight: 600, style: "normal" },
      ],
    },
  );
}
