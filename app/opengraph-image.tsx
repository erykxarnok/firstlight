import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import {
  BOX_H,
  BOX_POINTS,
  BOX_W,
  HERO_PITCH,
  HERO_YAW,
  LABEL_R,
  MED_R,
  MED_TOP_Z,
  PLAY_POINTS,
  poseSculpture,
  projectPoint,
  SPINDLE_R,
  VINYL_R,
  type Matrix,
  type Point,
} from "@/components/home/sculpture-geometry";
import { SITE_NAME } from "@/lib/release";

// The social card for the home page and the Studio: the home page's headline
// beside its record sculpture, drawn at rest from the same geometry. The
// sample release page uses its cover artwork instead.

export const alt = `${SITE_NAME} — Your work deserves a spotlight. Share your release, your story, and everything around it — in one beautiful place.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STONE = "#eff1eb";
const INK = "#0e2014";
const INK_DEEP = "#0b1a10";

const fontFile = (name: string) => readFile(join(process.cwd(), "assets/fonts", name));

const [jakartaMedium, jakartaBold, instrumentItalic, syneExtraBold, unboundedExtraLight] = await Promise.all([
  fontFile("plus-jakarta-sans-latin-500-normal.woff"),
  fontFile("plus-jakarta-sans-latin-700-normal.woff"),
  fontFile("instrument-serif-latin-400-italic.woff"),
  fontFile("syne-latin-800-normal.woff"),
  fontFile("unbounded-latin-200-normal.woff"),
]);

// ---------------------------------------------------------------- the sculpture, as SVG

const ART_W = 620;
const ART_H = 630;
const ORIGIN_X = 318;
const ORIGIN_Y = 292;
const SCALE = 1.2;

const { root, vinyl, box } = poseSculpture(HERO_YAW, HERO_PITCH);
const project = (m: Matrix, x: number, y: number, z: number) => projectPoint(m, x, y, z, ORIGIN_X, ORIGIN_Y, SCALE);
const fixed = (n: number) => n.toFixed(1);

function polygon(m: Matrix, points: Point[], z: number) {
  return points.map((p) => project(m, p.x, p.y, z)).map((p) => `${fixed(p.x)},${fixed(p.y)}`).join(" ");
}

function circle(m: Matrix, cx: number, cy: number, z: number, radius: number, segments = 72) {
  const points: Point[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
  }
  return polygon(m, points, z);
}

function SculptureArt() {
  const floor = project(root, 0, 148, -10);
  const vc = project(vinyl, 0, 0, 0);
  const lc = project(vinyl, 0, 0, 6);
  const boxTL = project(box, -BOX_W / 2, -BOX_H / 2, 14);
  const boxBR = project(box, BOX_W / 2, BOX_H / 2, 14);
  const ao = project(box, 2.5, 3.5, 14.1);
  const med = project(box, 0, 0, MED_TOP_Z);
  const sheenX = boxTL.x + (boxBR.x - boxTL.x) * 0.32;
  const sheenW = (boxBR.x - boxTL.x) * 0.34;

  // Two bands of light across the record, as the canvas draws them at rest.
  const bands = [0, Math.PI].map((offset) => {
    const base = offset + HERO_YAW * 0.6;
    const rim: Point[] = [];
    for (let k = -6; k <= 6; k++) {
      const a = base + (k / 6) * 0.25;
      rim.push({ x: Math.cos(a) * VINYL_R, y: Math.sin(a) * VINYL_R });
    }
    return `${fixed(vc.x)},${fixed(vc.y)} ${polygon(vinyl, rim, 0)}`;
  });

  // The equaliser etched into the glass, caught mid-bounce.
  const bars = Array.from({ length: 9 }, (_, i) => {
    const bx = -64 + i * 16;
    const wave = 4 + Math.abs(Math.sin(2.6 * 1.3 + i * 0.78)) * 6;
    const from = project(box, bx, 84, 14.05);
    const to = project(box, bx, 84 - wave, 14.05);
    return { from, to };
  });

  return (
    <svg width={ART_W} height={ART_H} viewBox={`0 0 ${ART_W} ${ART_H}`}>
      <defs>
        <radialGradient id="shadow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.09" stopColor="rgb(8,22,7)" stopOpacity="0.38" />
          <stop offset="0.56" stopColor="rgb(12,30,9)" stopOpacity="0.15" />
          <stop offset="1" stopColor="rgb(12,30,9)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="caustic" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.05" stopColor="rgb(185,255,30)" stopOpacity="0.32" />
          <stop offset="0.58" stopColor="rgb(158,234,22)" stopOpacity="0.12" />
          <stop offset="1" stopColor="rgb(158,234,22)" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="face"
          gradientUnits="userSpaceOnUse"
          cx={vc.x}
          cy={vc.y}
          r={VINYL_R * vc.s * 1.06}
          fx={vc.x - 36 * vc.s}
          fy={vc.y - 36 * vc.s}
        >
          <stop offset="0" stopColor="#1d371f" />
          <stop offset="0.52" stopColor="#152817" />
          <stop offset="1" stopColor="#0c1a0e" />
        </radialGradient>
        <radialGradient id="band" gradientUnits="userSpaceOnUse" cx={vc.x} cy={vc.y} r={VINYL_R * vc.s}>
          <stop offset="0.3" stopColor="rgb(185,255,30)" stopOpacity="0" />
          <stop offset="0.61" stopColor="rgb(185,255,30)" stopOpacity="0.14" />
          <stop offset="0.9" stopColor="rgb(226,255,130)" stopOpacity="0.1" />
          <stop offset="1" stopColor="rgb(185,255,30)" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="label"
          gradientUnits="userSpaceOnUse"
          cx={lc.x}
          cy={lc.y}
          r={LABEL_R * lc.s}
          fx={lc.x - 12 * lc.s}
          fy={lc.y - 12 * lc.s}
        >
          <stop offset="0" stopColor="#e2ff7a" />
          <stop offset="0.55" stopColor="#b9ff1e" />
          <stop offset="1" stopColor="#94de0e" />
        </radialGradient>
        <linearGradient
          id="sheen"
          gradientUnits="userSpaceOnUse"
          x1={sheenX - sheenW}
          y1={boxTL.y}
          x2={sheenX + sheenW}
          y2={boxBR.y}
        >
          <stop offset="0" stopColor="rgb(248,255,220)" stopOpacity="0" />
          <stop offset="0.5" stopColor="rgb(248,255,220)" stopOpacity="0.26" />
          <stop offset="1" stopColor="rgb(248,255,220)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1={boxTL.x} y1={boxTL.y} x2={boxBR.x} y2={boxBR.y}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="0.42" stopColor="rgb(208,255,80)" stopOpacity="0.52" />
          <stop offset="1" stopColor="rgb(118,196,22)" stopOpacity="0.3" />
        </linearGradient>
        <radialGradient id="ao" gradientUnits="userSpaceOnUse" cx={ao.x} cy={ao.y} r={MED_R * 1.16 * ao.s}>
          <stop offset="0.36" stopColor="rgb(8,22,9)" stopOpacity="0.56" />
          <stop offset="0.82" stopColor="rgb(10,26,10)" stopOpacity="0.24" />
          <stop offset="1" stopColor="rgb(10,26,10)" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="medallion"
          gradientUnits="userSpaceOnUse"
          cx={med.x}
          cy={med.y}
          r={MED_R * med.s}
          fx={med.x - MED_R * 0.34 * med.s}
          fy={med.y - MED_R * 0.34 * med.s}
        >
          <stop offset="0" stopColor="#254527" />
          <stop offset="0.58" stopColor="#142415" />
          <stop offset="1" stopColor="#0c180d" />
        </radialGradient>
        <clipPath id="record">
          <polygon points={circle(vinyl, 0, 0, 0, VINYL_R)} />
        </clipPath>
        <clipPath id="glass">
          <polygon points={polygon(box, BOX_POINTS, 14)} />
        </clipPath>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3.5 * SCALE} />
        </filter>
      </defs>

      {/* Floor shadow and lime glow */}
      <ellipse cx={floor.x} cy={floor.y} rx={152 * SCALE * 1.12} ry={152 * SCALE * 0.19} fill="url(#shadow)" />
      <ellipse
        cx={floor.x - 56 * SCALE * 1.12}
        cy={floor.y}
        rx={114 * SCALE * 1.12}
        ry={114 * SCALE * 0.19}
        fill="url(#caustic)"
      />

      {/* The record: an extruded disc, its face, grooves, light and the glass box's shadow */}
      {Array.from({ length: 9 }, (_, s) => {
        const shade = Math.round(11 + s * 1.4);
        return (
          <polygon
            key={s}
            points={circle(vinyl, 0, 0, -18 + 2 * s, VINYL_R)}
            fill={`rgb(${shade},${shade + 14},${shade + 3})`}
          />
        );
      })}
      <polygon
        points={circle(vinyl, 0, 0, -2, VINYL_R)}
        fill="none"
        stroke="rgb(185,255,30)"
        strokeOpacity="0.18"
        strokeWidth={1.2 * SCALE}
      />
      <polygon points={circle(vinyl, 0, 0, 0, VINYL_R)} fill="url(#face)" />
      <g clipPath="url(#record)">
        {Array.from({ length: 15 }, (_, g) => (
          <polygon
            key={g}
            points={circle(vinyl, 0, 0, 0, 50 + g * 5.2)}
            fill="none"
            stroke={g % 3 === 0 ? "rgb(120,170,46)" : "rgb(76,115,38)"}
            strokeOpacity={g % 3 === 0 ? 0.44 : 0.38}
            strokeWidth={(g % 3 === 0 ? 1.15 : 0.8) * SCALE}
          />
        ))}
        {bands.map((points, i) => (
          <polygon key={i} points={points} fill="url(#band)" />
        ))}
        <polygon points={polygon(box, BOX_POINTS, -22)} fill="rgb(6,18,7)" fillOpacity="0.3" />
      </g>

      {/* Lime label with a bevel, and the spindle hole */}
      {[0, 1, 2, 3].map((l) => (
        <polygon key={l} points={circle(vinyl, 0, 0, 1 + (5 * l) / 3, LABEL_R, 48)} fill={l < 3 ? "#86ce10" : "#b9ff1e"} />
      ))}
      <polygon points={circle(vinyl, 0, 0, 6, LABEL_R, 48)} fill="url(#label)" />
      <polygon
        points={circle(vinyl, 0, 0, 6.1, LABEL_R * 0.68, 40)}
        fill="none"
        stroke="rgb(20,48,12)"
        strokeOpacity="0.22"
        strokeWidth={0.9 * SCALE}
      />
      <polygon
        points={circle(vinyl, 0, 0, 6.3, SPINDLE_R, 32)}
        fill="#0d1b0e"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth={0.85 * SCALE}
      />

      {/* The frosted glass box */}
      {Array.from({ length: 6 }, (_, b) => (
        <polygon
          key={b}
          points={polygon(box, BOX_POINTS, (14 * b) / 6)}
          fill="rgb(176,244,34)"
          fillOpacity="0.08"
          stroke="rgb(214,255,86)"
          strokeOpacity="0.24"
          strokeWidth={1.2 * SCALE}
        />
      ))}
      <g clipPath="url(#glass)">
        {bars.map(({ from, to }, i) => (
          <line
            key={i}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="rgb(20,56,12)"
            strokeOpacity="0.28"
            strokeWidth={2.2 * SCALE}
            strokeLinecap="round"
          />
        ))}
        <polygon points={polygon(box, BOX_POINTS, 14)} fill="url(#sheen)" />
      </g>
      <polygon points={polygon(box, BOX_POINTS, 14)} fill="none" stroke="url(#rim)" strokeWidth={1.65 * SCALE} />

      {/* The play button */}
      <polygon points={circle(box, 2.5, 3.5, 14.1, MED_R * 1.15, 48)} fill="url(#ao)" />
      {Array.from({ length: 7 }, (_, m) => {
        const c = Math.round(14 + m * 1.5);
        return (
          <polygon
            key={m}
            points={circle(box, 0, 0, 14 + ((MED_TOP_Z - 14) * m) / 7, MED_R, 52)}
            fill={`rgb(${c},${c + 15},${c + 3})`}
          />
        );
      })}
      <polygon
        points={circle(box, 0, 0, MED_TOP_Z, MED_R, 56)}
        fill="url(#medallion)"
        stroke="rgb(185,255,30)"
        strokeOpacity="0.36"
        strokeWidth={1.35 * SCALE}
      />
      <polygon points={polygon(box, PLAY_POINTS, MED_TOP_Z + 0.4)} fill="rgb(185,255,30)" fillOpacity="0.38" filter="url(#glow)" />
      <polygon
        points={polygon(box, PLAY_POINTS, MED_TOP_Z + 0.4)}
        fill="#b9ff1e"
        stroke="rgb(246,255,210)"
        strokeOpacity="0.45"
        strokeWidth={0.85 * SCALE}
      />
    </svg>
  );
}

// ---------------------------------------------------------------- the card

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: STONE,
          fontFamily: "Plus Jakarta Sans",
          color: INK,
        }}
      >
        {/* The home page's atmosphere: a lime glow around the sculpture, forest beneath it */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <defs>
            <radialGradient id="atmosphere" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="rgb(200,250,70)" stopOpacity="0.8" />
              <stop offset="0.48" stopColor="rgb(185,255,30)" stopOpacity="0.34" />
              <stop offset="0.8" stopColor="rgb(185,255,30)" stopOpacity="0.08" />
              <stop offset="1" stopColor="rgb(185,255,30)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ground" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="rgb(14,34,8)" stopOpacity="0.96" />
              <stop offset="0.52" stopColor="rgb(26,56,14)" stopOpacity="0.86" />
              <stop offset="0.86" stopColor="rgb(26,56,14)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="900" cy="330" rx="470" ry="350" fill="url(#atmosphere)" />
          <ellipse cx="930" cy="700" rx="520" ry="230" fill="url(#ground)" />
        </svg>

        <div style={{ position: "absolute", top: 0, right: 0, display: "flex" }}>
          <SculptureArt />
        </div>

        <div
          style={{
            position: "relative",
            width: 640,
            height: "100%",
            padding: "60px 0 62px 72px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 27, lineHeight: 1 }}>
              <span style={{ fontFamily: "Syne", fontWeight: 800, letterSpacing: "0.14em" }}>FIRST</span>
              <span
                style={{
                  marginLeft: 2,
                  fontFamily: "Unbounded",
                  fontWeight: 200,
                  fontSize: 24,
                  letterSpacing: "0.22em",
                  color: "#13281a",
                }}
              >
                LIGHT
              </span>
            </div>
            {/* The beam: about a third of the wordmark's width, as on the page */}
            <div
              style={{
                width: 94,
                height: 2,
                marginTop: 10,
                borderRadius: 2,
                opacity: 0.7,
                backgroundImage:
                  "linear-gradient(90deg, rgba(185,255,30,0) 0%, rgba(130,214,18,0.78) 28%, #b9ff1e 50%, rgba(130,214,18,0.78) 72%, rgba(185,255,30,0) 100%)",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 84,
                fontWeight: 700,
                lineHeight: 0.98,
                letterSpacing: "0.005em",
              }}
            >
              <div style={{ display: "flex" }}>Your work</div>
              <div style={{ display: "flex" }}>deserves</div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <span>a</span>
                <div style={{ display: "flex", position: "relative", marginLeft: 22, paddingRight: 6 }}>
                  <span
                    style={{
                      fontFamily: "Instrument Serif",
                      fontStyle: "italic",
                      fontWeight: 400,
                      fontSize: 100,
                      lineHeight: 0.9,
                      letterSpacing: "0.02em",
                      color: INK_DEEP,
                    }}
                  >
                    spotlight
                  </span>
                  <div
                    style={{
                      position: "absolute",
                      left: 2,
                      right: 6,
                      bottom: 0,
                      height: 4,
                      borderRadius: 4,
                      backgroundImage:
                        "linear-gradient(90deg, #b9ff1e 0%, #78c800 52%, rgba(14,32,20,0.24) 86%, rgba(14,32,20,0) 100%)",
                      boxShadow: "0 0 12px rgba(185,255,30,0.6)",
                    }}
                  />
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 30,
                maxWidth: 520,
                fontSize: 26,
                lineHeight: 1.42,
                fontWeight: 500,
                color: "rgba(14,32,20,0.78)",
              }}
            >
              <span>Share your release, your story, and everything around it —</span>
              <span style={{ fontWeight: 700, color: INK }}>in one beautiful place.</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Plus Jakarta Sans", data: jakartaMedium, weight: 500, style: "normal" },
        { name: "Plus Jakarta Sans", data: jakartaBold, weight: 700, style: "normal" },
        { name: "Instrument Serif", data: instrumentItalic, weight: 400, style: "italic" },
        { name: "Syne", data: syneExtraBold, weight: 800, style: "normal" },
        { name: "Unbounded", data: unboundedExtraLight, weight: 200, style: "normal" },
      ],
    },
  );
}
