import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import { release } from "@/content/release";
import { formatReleaseDate, getHeadline, getTypeCopy, splitTitle } from "@/lib/release";

// The social card shown when the page is shared. It is drawn from
// content/release.ts at build time, so it never falls out of step with the page.

export const alt = getHeadline(release);
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0c0b0a";
const BONE = "#ede6da";
const MUTED = "#a49a8c";
const SUBTLE = "#8d8478";
const ACCENT = "#f0b48a";

const ART_WIDTH = 456;
const COPY_WIDTH = size.width - ART_WIDTH - 2 * 72;

const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

const [newsreaderLight, newsreaderLightItalic, archivoMedium, archivoExpanded, artworkSrc] =
  await Promise.all([
    fontFile("Newsreader-Light.ttf"),
    fontFile("Newsreader-LightItalic.ttf"),
    fontFile("Archivo-Medium.ttf"),
    fontFile("Archivo-ExpandedSemiBold.ttf"),
    loadArtwork(release.artwork.src),
  ]);

/** Local artwork is inlined; a remote https URL is fetched by the renderer. */
async function loadArtwork(src: string) {
  if (/^https?:\/\//.test(src)) return src;
  const types: Record<string, string> = { ".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png" };
  const type = types[extname(src).toLowerCase()];
  if (!type) throw new Error(`Social card: use a .jpg or .png artwork, not "${src}".`);
  const data = await readFile(join(process.cwd(), "public", src));
  return `data:image/${type};base64,${data.toString("base64")}`;
}

export default function OpengraphImage() {
  const copy = getTypeCopy(release.type);
  const title = splitTitle(release.title, release.titleEmphasis);
  // As in the hero, an emphasis that ends the title starts its own line.
  const lines =
    title.emphasis && !title.after.trim()
      ? [{ text: title.before.trim(), italic: false }, { text: title.emphasis, italic: true }]
      : [{ text: release.title, italic: false }];
  const longest = Math.max(...lines.map((line) => line.text.length));
  const titleSize = Math.round(Math.min(112, Math.max(64, COPY_WIDTH / (longest * 0.45))));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: INK,
          color: BONE,
          fontFamily: "Archivo",
        }}
      >
        <div
          style={{
            width: size.width - ART_WIDTH,
            padding: "64px 72px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <svg width="42" height="23" viewBox="0 0 26 14">
                <path d="M6 11.5a7 7 0 0 1 14 0Z" fill={ACCENT} />
                <rect x="0" y="12.5" width="26" height="1.5" fill={BONE} />
              </svg>
              <div
                style={{
                  marginLeft: 20,
                  fontFamily: "Archivo Expanded",
                  fontSize: 22,
                  letterSpacing: "0.32em",
                }}
              >
                {release.studio.name.toUpperCase()}
              </div>
            </div>
            {release.isSample ? (
              <div
                style={{
                  display: "flex",
                  border: `1px solid rgba(237,230,218,0.26)`,
                  padding: "6px 10px",
                  fontSize: 13,
                  letterSpacing: "0.2em",
                  color: MUTED,
                }}
              >
                SAMPLE RELEASE
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: 16,
                letterSpacing: "0.2em",
                color: MUTED,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: 8, backgroundColor: ACCENT }} />
              <div style={{ marginLeft: 16, color: BONE }}>{copy.label.toUpperCase()}</div>
              <div style={{ width: 28, height: 1, margin: "0 16px", backgroundColor: SUBTLE }} />
              <div>{formatReleaseDate(release.releaseDate).toUpperCase()}</div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 28,
                fontFamily: "Newsreader",
                fontSize: titleSize,
                lineHeight: 0.94,
                letterSpacing: "-0.025em",
              }}
            >
              {lines.map((line) => (
                <div key={line.text} style={{ fontStyle: line.italic ? "italic" : "normal" }}>
                  {line.text}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", marginTop: 36, fontSize: 26 }}>
              <span style={{ color: MUTED }}>{copy.byline}</span>
              <span style={{ marginLeft: 8 }}>{release.creator.name}</span>
            </div>
          </div>
        </div>

        <div style={{ width: ART_WIDTH, height: "100%", display: "flex" }}>
          <img
            src={artworkSrc}
            alt=""
            width={ART_WIDTH}
            height={size.height}
            style={{
              width: ART_WIDTH,
              height: size.height,
              objectFit: "cover",
              objectPosition: release.artwork.focus ?? "50% 50%",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Newsreader", data: newsreaderLight, weight: 300, style: "normal" },
        { name: "Newsreader", data: newsreaderLightItalic, weight: 300, style: "italic" },
        { name: "Archivo", data: archivoMedium, weight: 500, style: "normal" },
        { name: "Archivo Expanded", data: archivoExpanded, weight: 600, style: "normal" },
      ],
    },
  );
}
