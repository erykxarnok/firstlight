import { encode } from "uqr";

/** A QR code needs four modules of light margin around it to scan reliably. */
const QUIET_ZONE = 4;

/**
 * The QR code for a link, as rows of dark (true) and light modules, or null
 * when the link is too long for a QR code to hold.
 */
export function qrModules(text: string) {
  try {
    // Lowest error correction keeps long links at a scannable size; boostEcc
    // raises it whenever that costs no extra size.
    return encode(text, { ecc: "L", boostEcc: true, border: 0 }).data;
  } catch {
    return null;
  }
}

/** Draws the code with its quiet zone, `scale` pixels per module. */
export function drawQr(canvas: HTMLCanvasElement, modules: boolean[][], scale: number) {
  const count = modules.length + QUIET_ZONE * 2;
  canvas.width = count * scale;
  canvas.height = count * scale;
  const g = canvas.getContext("2d");
  if (!g) return;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = "#0C1A11";
  modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) g.fillRect((x + QUIET_ZONE) * scale, (y + QUIET_ZONE) * scale, scale, scale);
    }),
  );
}

/** A print-ready PNG of the code, about 1200 pixels across. */
export function qrPng(modules: boolean[][]) {
  const canvas = document.createElement("canvas");
  drawQr(canvas, modules, Math.max(8, Math.ceil(1200 / (modules.length + QUIET_ZONE * 2))));
  return canvas.toDataURL("image/png");
}
