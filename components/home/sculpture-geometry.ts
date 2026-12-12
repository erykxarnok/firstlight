/**
 * The shape of the home page's record sculpture, shared by the canvas that
 * animates it (sculpture.ts) and the social card that shows it at rest
 * (app/opengraph-image.tsx). Plain maths: no DOM.
 *
 * Units are sculpture units; the projection scales them to pixels.
 */

export type Matrix = number[];
export type Point = { x: number; y: number };
export type Projected = { x: number; y: number; z: number; s: number };

export const DEG = Math.PI / 180;
export const CAM_DIST = 980;

export const VINYL_R = 128;
export const LABEL_R = 42;
export const SPINDLE_R = 13.5;

export const BOX_W = 208;
export const BOX_H = 208;
export const BOX_RAD = 34;
export const BOX_ROT_Z = -10 * DEG;

export const MED_R = 48;
/** The play button's raised top, above the glass. */
export const MED_TOP_Z = 24;

/** The resting pose: turned a little to the left and tipped back. */
export const HERO_YAW = -0.22;
export const HERO_PITCH = 0.1;

// ---------------------------------------------------------------- matrices (row-major 4×4)

export function multiply(a: Matrix, b: Matrix): Matrix {
  const out = new Array<number>(16);
  for (let r = 0; r < 4; r++) {
    const r4 = r * 4;
    for (let c = 0; c < 4; c++) {
      out[r4 + c] = a[r4] * b[c] + a[r4 + 1] * b[4 + c] + a[r4 + 2] * b[8 + c] + a[r4 + 3] * b[12 + c];
    }
  }
  return out;
}

export const translate = (x: number, y: number, z: number): Matrix => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z, 0, 0, 0, 1];

export function rotateX(rad: number): Matrix {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1];
}

export function rotateY(rad: number): Matrix {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1];
}

export function rotateZ(rad: number): Matrix {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

/**
 * Places the parts: one parent transform, with the record hung behind and to
 * the right and the glass box (carrying the play button) in front and to the left.
 */
export function poseSculpture(yaw: number, pitch: number, bobY = 0) {
  const root = multiply(translate(0, bobY, 0), multiply(rotateY(yaw), rotateX(pitch)));
  return {
    root,
    vinyl: multiply(root, translate(70, 10, -22)),
    box: multiply(root, multiply(translate(-60, 4, 18), rotateZ(BOX_ROT_Z))),
  };
}

/** Perspective projection: `s` is the pixels per unit at that depth. */
export function projectPoint(
  m: Matrix,
  x: number,
  y: number,
  z: number,
  originX: number,
  originY: number,
  unitScale: number,
): Projected {
  const wx = m[0] * x + m[1] * y + m[2] * z + m[3];
  const wy = m[4] * x + m[5] * y + m[6] * z + m[7];
  const wz = m[8] * x + m[9] * y + m[10] * z + m[11];
  const persp = CAM_DIST / (CAM_DIST - wz);
  return { x: originX + wx * persp * unitScale, y: originY + wy * persp * unitScale, z: wz, s: persp * unitScale };
}

// ---------------------------------------------------------------- shapes (local coordinates)

export function roundedRect(w: number, h: number, rad: number, stepsPerCorner: number): Point[] {
  const hw = w / 2;
  const hh = h / 2;
  const corners = [
    { cx: hw - rad, cy: -hh + rad, a0: -Math.PI / 2, a1: 0 },
    { cx: hw - rad, cy: hh - rad, a0: 0, a1: Math.PI / 2 },
    { cx: -hw + rad, cy: hh - rad, a0: Math.PI / 2, a1: Math.PI },
    { cx: -hw + rad, cy: -hh + rad, a0: Math.PI, a1: Math.PI * 1.5 },
  ];
  const points: Point[] = [];
  for (const corner of corners) {
    for (let i = 0; i <= stepsPerCorner; i++) {
      const a = corner.a0 + (corner.a1 - corner.a0) * (i / stepsPerCorner);
      points.push({ x: corner.cx + Math.cos(a) * rad, y: corner.cy + Math.sin(a) * rad });
    }
  }
  return points;
}

/** A play triangle with rounded corners, nudged right so it looks centred. */
export function playTriangle(radius: number): Point[] {
  const offsetX = 3.5;
  const r = radius * 0.44;
  const raw = [
    { x: offsetX + r, y: 0 },
    { x: offsetX - r * 0.5, y: r * 0.8660254 },
    { x: offsetX - r * 0.5, y: -r * 0.8660254 },
  ];
  const cornerFrac = 0.22;
  const arcSteps = 5;
  const points: Point[] = [];
  for (let i = 0; i < 3; i++) {
    const prev = raw[(i + 2) % 3];
    const curr = raw[i];
    const next = raw[(i + 1) % 3];
    const p1x = curr.x + (prev.x - curr.x) * cornerFrac;
    const p1y = curr.y + (prev.y - curr.y) * cornerFrac;
    const p2x = curr.x + (next.x - curr.x) * cornerFrac;
    const p2y = curr.y + (next.y - curr.y) * cornerFrac;
    for (let s = 0; s <= arcSteps; s++) {
      const t = s / arcSteps;
      const inv = 1 - t;
      points.push({
        x: inv * inv * p1x + 2 * inv * t * curr.x + t * t * p2x,
        y: inv * inv * p1y + 2 * inv * t * curr.y + t * t * p2y,
      });
    }
  }
  return points;
}

export const BOX_POINTS = roundedRect(BOX_W, BOX_H, BOX_RAD, 7);
export const PLAY_POINTS = playTriangle(MED_R);
