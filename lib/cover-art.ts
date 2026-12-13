import type { CoverRecipe, Framing } from "@/content/types";

/**
 * The Studio's generated covers. A cover is stored as a recipe (a preset and a
 * seed), so it travels in a release link, and is drawn on a canvas wherever it
 * is shown, with the release's own title, artist and type on it.
 */

export const COVER_SIZES: Record<Framing, { width: number; height: number; label: string }> = {
  square: { width: 800, height: 800, label: "1:1" },
  poster: { width: 680, height: 1020, label: "2:3" },
  still: { width: 960, height: 540, label: "16:9" },
};

export const COVER_PRESET_NAMES: Record<CoverRecipe["preset"], string> = {
  eclipse: "Acid Eclipse",
  noir: "Noir Vinyl",
  solar: "Solar Grain",
  prism: "Obsidian Prism",
};

export interface CoverLettering {
  title: string;
  artist: string;
  /** e.g. "EP" or "Short Film". */
  kind: string;
}

const LIME = "#C4FF3A";
const OBSIDIAN = "#0C1A11";

/** The page's own typefaces, so lettering on a cover matches the site. */
function pageFonts() {
  const root = getComputedStyle(document.documentElement);
  const sans = getComputedStyle(document.body).fontFamily || "sans-serif";
  const mono = root.getPropertyValue("--font-jetbrains").trim() || "ui-monospace, monospace";
  return { sans, mono };
}

/** Shrinks a font until the text fits the width. */
function fitText(g: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, width: number) {
  let px = size;
  g.font = `${weight} ${px}px ${family}`;
  while (px > 10 && g.measureText(text).width > width) {
    px -= 2;
    g.font = `${weight} ${px}px ${family}`;
  }
}

export function drawCover(canvas: HTMLCanvasElement, recipe: CoverRecipe, framing: Framing, lettering: CoverLettering) {
  const { width: w, height: h } = COVER_SIZES[framing];
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return;

  const { preset, seed } = recipe;
  const cx = w * 0.5;
  const cy = h * 0.45;
  const side = Math.min(w, h);
  const shift = ((seed * 47) % 140) - 70;
  g.save();
  g.clearRect(0, 0, w, h);

  if (preset === "eclipse") {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, OBSIDIAN);
    bg.addColorStop(1, "#173420");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const gx = w * 0.62 + shift * 0.5;
    const gy = h * 0.34 + shift * 0.35;
    const glow = g.createRadialGradient(gx, gy, side * 0.03, gx, gy, side * 0.56);
    glow.addColorStop(0, LIME);
    glow.addColorStop(0.32, "rgba(196,255,58,0.34)");
    glow.addColorStop(1, "rgba(196,255,58,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    g.beginPath();
    g.arc(gx - side * 0.04, gy + side * 0.03, side * 0.2, 0, Math.PI * 2);
    g.fillStyle = "#09140C";
    g.fill();
  } else if (preset === "noir") {
    g.fillStyle = "#0A160E";
    g.fillRect(0, 0, w, h);
    const x = cx + shift * 0.2;
    const ringStep = side * 0.028;
    const accent = side * 0.146;
    for (let r = side * 0.09; r <= side * 0.44; r += ringStep) {
      const lit = Math.abs(r - accent) < ringStep / 2;
      g.beginPath();
      g.arc(x, cy, r, 0, Math.PI * 2);
      g.strokeStyle = lit ? LIME : "rgba(196,255,58,0.22)";
      g.lineWidth = lit ? 5 : 2;
      g.stroke();
    }
    g.beginPath();
    g.arc(x, cy, side * 0.08, 0, Math.PI * 2);
    g.fillStyle = LIME;
    g.fill();
    g.beginPath();
    g.arc(x, cy, side * 0.024, 0, Math.PI * 2);
    g.fillStyle = "#0A160E";
    g.fill();
  } else if (preset === "solar") {
    const bg = g.createLinearGradient(shift, 0, w, h);
    bg.addColorStop(0, "#F2F3ED");
    bg.addColorStop(0.52, LIME);
    bg.addColorStop(1, "#142D16");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(12,26,17,0.2)";
    g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const p = side * 0.065 + i * side * 0.0275 + (seed % 5) * 4;
      g.strokeRect(p, p, w - p * 2, h - p * 2);
    }
  } else {
    g.fillStyle = "#0B180F";
    g.fillRect(0, 0, w, h);
    g.translate(cx, cy);
    g.rotate(seed * 0.35);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      const ray = g.createLinearGradient(0, -side * 0.48, 0, side * 0.48);
      ray.addColorStop(0, "rgba(196,255,58,0.45)");
      ray.addColorStop(0.55, "rgba(196,255,58,0.05)");
      ray.addColorStop(1, "rgba(196,255,58,0)");
      g.fillStyle = ray;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-side * 0.11, -side * 0.48);
      g.lineTo(side * 0.11, -side * 0.48);
      g.closePath();
      g.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  const { sans, mono } = pageFonts();
  const light = preset === "solar";
  // Clear of the viewfinder corners the Studio and the release page draw over covers.
  const margin = side * 0.11;
  const textWidth = w - margin * 2;
  g.textBaseline = "alphabetic";

  g.fillStyle = light ? "rgba(12,26,17,0.72)" : "rgba(196,255,58,0.88)";
  fitText(g, lettering.kind.toUpperCase(), "500", Math.round(side * 0.025), mono, textWidth);
  g.fillText(lettering.kind.toUpperCase(), margin, margin + side * 0.025);

  g.fillStyle = light ? OBSIDIAN : "#F2F3ED";
  fitText(g, lettering.title.toUpperCase(), "800", Math.round(side * 0.058), sans, textWidth);
  g.fillText(lettering.title.toUpperCase(), margin, h - margin - side * 0.06);

  g.fillStyle = light ? "rgba(12,26,17,0.76)" : LIME;
  fitText(g, lettering.artist.toUpperCase(), "500", Math.round(side * 0.028), mono, textWidth);
  g.fillText(lettering.artist.toUpperCase(), margin, h - margin);
  g.restore();
}
