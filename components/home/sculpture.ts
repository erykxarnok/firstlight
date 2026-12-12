/**
 * The home page's record sculpture: a spinning vinyl, a frosted glass box
 * and a play button, drawn in 3D on a 2D canvas. Drag to tilt it; click or
 * press Enter / Space to toggle "play", which spins the record faster.
 *
 * The canvas covers the whole stage and the sculpture is centred on the slot
 * element, so it can spill past the slot without being clipped.
 */

import {
  BOX_H,
  BOX_POINTS,
  BOX_W,
  DEG,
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
} from "./sculpture-geometry";

export type SculptureController = {
  toggle: () => void;
  reset: () => void;
  destroy: () => void;
};

type Options = {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The element the sculpture is centred on; it receives pointer and key events. */
  slot: HTMLElement;
  initialPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
};

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value));

// ---------------------------------------------------------------- the sculpture

export function startSculpture({ stage, canvas, slot, initialPlaying = false, onPlayingChange }: Options): SculptureController {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return { toggle() {}, reset() {}, destroy() {} };
  const ctx = context;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Geometry, in CSS pixels relative to the stage.
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let originX = 0;
  let originY = 0;
  let unitScale = 0.85;

  // Motion state.
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = 0;
  let dragYawOffset = 0;
  let dragPitchOffset = 0;
  let hoverYawOffset = 0;
  let hoverPitchOffset = 0;
  let curYaw = HERO_YAW;
  let curPitch = HERO_PITCH;
  let velYaw = 0;
  let velPitch = 0;
  let vinylAngle = 0;
  let isPlaying = initialPlaying;
  let spinSpeed = isPlaying ? 2.55 : 0.58;
  let pressZ = 0;
  let pressVel = 0;
  const pulses: { progress: number }[] = [];

  // Where the play button landed on screen, for hit testing.
  let medX = 0;
  let medY = 0;
  let medR = 45;

  let frame = 0;
  let lastTime = performance.now();
  let destroyed = false;

  function measure() {
    const stageRect = stage.getBoundingClientRect();
    const rect = slot.getBoundingClientRect();
    const w = Math.max(1, Math.round(stageRect.width));
    const h = Math.max(1, Math.round(stageRect.height));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== cssW || h !== cssH || nextDpr !== dpr) {
      cssW = w;
      cssH = h;
      dpr = nextDpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const slotW = rect.width > 10 ? rect.width : cssW;
    const slotH = rect.height > 10 ? rect.height : Math.max(190, Math.min(window.innerHeight * 0.34, 380));
    originX = rect.width > 10 ? rect.left - stageRect.left + slotW / 2 : cssW / 2;
    originY = rect.height > 10 ? rect.top - stageRect.top + slotH / 2 : cssH * 0.58;
    // Fit both the slot's height and the screen's width, with room to breathe.
    unitScale = Math.max(0.38, Math.min(slotH * 0.9, slotW * 0.84, 440) / 304);
  }

  function project(m: Matrix, x: number, y: number, z: number) {
    return projectPoint(m, x, y, z, originX, originY, unitScale);
  }

  function traceCircle(m: Matrix, cx: number, cy: number, z: number, radius: number, segments: number) {
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const p = project(m, cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }

  function tracePoly(m: Matrix, points: Point[], z: number) {
    ctx.beginPath();
    points.forEach((point, i) => {
      const p = project(m, point.x, point.y, z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
  }

  function render(now: number) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const t = now * 0.001;

    measure();

    let bobY = 0;
    if (!reducedMotion) {
      bobY = Math.sin(t * 1.35) * 6.5;
      const idleYaw = Math.sin(t * 0.72) * 3.2 * DEG;
      const idlePitch = Math.cos(t * 0.58) * 1.8 * DEG;
      const targetYaw = HERO_YAW + (isDragging ? dragYawOffset : hoverYawOffset + idleYaw);
      const targetPitch = HERO_PITCH + (isDragging ? dragPitchOffset : hoverPitchOffset + idlePitch);
      const stiffness = isDragging ? 0.22 : 0.085;
      const damping = isDragging ? 0.68 : 0.8;
      velYaw = (velYaw + (targetYaw - curYaw) * stiffness) * damping;
      velPitch = (velPitch + (targetPitch - curPitch) * stiffness) * damping;
      curYaw += velYaw;
      curPitch += velPitch;

      const targetSpin = isPlaying ? 2.55 : 0.58;
      spinSpeed += (targetSpin - spinSpeed) * Math.min(1, dt * 4.2);
      vinylAngle = (vinylAngle + spinSpeed * dt) % (Math.PI * 2);

      pressVel = (pressVel + (0 - pressZ) * 0.26) * 0.72;
      pressZ += pressVel;
    }

    const { root, vinyl, box } = poseSculpture(curYaw, curPitch, bobY);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // ---- Floor shadow and lime glow, held close under the record
    const floor = project(root, 0, 148, -10);
    const floorScale = 1 - bobY * 0.007;
    ctx.save();
    ctx.translate(floor.x, floor.y);
    ctx.scale(1.12 * floorScale, 0.19 * floorScale);
    const shadow = ctx.createRadialGradient(0, 0, 14 * unitScale, 0, 0, 152 * unitScale);
    shadow.addColorStop(0, "rgba(8, 22, 7, 0.38)");
    shadow.addColorStop(0.56, "rgba(12, 30, 9, 0.15)");
    shadow.addColorStop(1, "rgba(12, 30, 9, 0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, 152 * unitScale, 0, Math.PI * 2);
    ctx.fill();
    const caustic = ctx.createRadialGradient(-56 * unitScale, 0, 6 * unitScale, -56 * unitScale, 0, 114 * unitScale);
    caustic.addColorStop(0, isPlaying ? "rgba(206, 255, 62, 0.48)" : "rgba(185, 255, 30, 0.32)");
    caustic.addColorStop(0.58, "rgba(158, 234, 22, 0.12)");
    caustic.addColorStop(1, "rgba(158, 234, 22, 0)");
    ctx.fillStyle = caustic;
    ctx.beginPath();
    ctx.arc(-56 * unitScale, 0, 114 * unitScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ---- The record: an extruded matte disc
    for (let s = 0; s < 9; s++) {
      const z = -18 + (18 * s) / 9;
      const shade = Math.round(11 + s * 1.4);
      traceCircle(vinyl, 0, 0, z, VINYL_R, 64);
      ctx.fillStyle = `rgb(${shade}, ${shade + 14}, ${shade + 3})`;
      ctx.fill();
    }
    traceCircle(vinyl, 0, 0, -2, VINYL_R, 64);
    ctx.strokeStyle = "rgba(185, 255, 30, 0.18)";
    ctx.lineWidth = 1.2 * unitScale;
    ctx.stroke();

    const vc = project(vinyl, 0, 0, 0);
    traceCircle(vinyl, 0, 0, 0, VINYL_R, 72);
    const face = ctx.createRadialGradient(vc.x - 36 * vc.s, vc.y - 36 * vc.s, 10 * vc.s, vc.x, vc.y, VINYL_R * vc.s * 1.06);
    face.addColorStop(0, "#1D371F");
    face.addColorStop(0.52, "#152817");
    face.addColorStop(1, "#0C1A0E");
    ctx.fillStyle = face;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Grooves
    for (let g = 0; g < 15; g++) {
      traceCircle(vinyl, 0, 0, 0, 50 + g * 5.2, 64);
      ctx.strokeStyle = g % 3 === 0 ? "rgba(120, 170, 46, 0.44)" : "rgba(76, 115, 38, 0.38)";
      ctx.lineWidth = (g % 3 === 0 ? 1.15 : 0.8) * unitScale;
      ctx.stroke();
    }
    // Light bands that turn with the record and the tilt
    for (let w = 0; w < 2; w++) {
      const base = vinylAngle + w * Math.PI + curYaw * 0.6;
      ctx.beginPath();
      ctx.moveTo(vc.x, vc.y);
      for (let k = -6; k <= 6; k++) {
        const a = base + (k / 6) * 0.25;
        const p = project(vinyl, Math.cos(a) * VINYL_R, Math.sin(a) * VINYL_R, 0);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      const band = ctx.createRadialGradient(vc.x, vc.y, 38 * vc.s, vc.x, vc.y, VINYL_R * vc.s);
      band.addColorStop(0, "rgba(185, 255, 30, 0)");
      band.addColorStop(0.45, "rgba(185, 255, 30, 0.14)");
      band.addColorStop(0.85, "rgba(226, 255, 130, 0.10)");
      band.addColorStop(1, "rgba(185, 255, 30, 0)");
      ctx.fillStyle = band;
      ctx.fill();
    }
    // The glass box's shadow on the record
    tracePoly(box, BOX_POINTS, -22);
    ctx.fillStyle = "rgba(6, 18, 7, 0.30)";
    ctx.fill();
    ctx.restore();

    // Lime label with a bevel
    for (let l = 0; l < 4; l++) {
      traceCircle(vinyl, 0, 0, 1 + (5 * l) / 3, LABEL_R, 48);
      ctx.fillStyle = l < 3 ? "#86CE10" : "#B9FF1E";
      ctx.fill();
    }
    const lc = project(vinyl, 0, 0, 6);
    traceCircle(vinyl, 0, 0, 6, LABEL_R, 48);
    const label = ctx.createRadialGradient(lc.x - 12 * lc.s, lc.y - 12 * lc.s, 3 * lc.s, lc.x, lc.y, LABEL_R * lc.s);
    label.addColorStop(0, "#E2FF7A");
    label.addColorStop(0.55, "#B9FF1E");
    label.addColorStop(1, "#94DE0E");
    ctx.fillStyle = label;
    ctx.fill();
    traceCircle(vinyl, 0, 0, 6.1, LABEL_R * 0.68, 40);
    ctx.strokeStyle = "rgba(20, 48, 12, 0.22)";
    ctx.lineWidth = 0.9 * unitScale;
    ctx.stroke();
    // Spindle hole
    traceCircle(vinyl, 0, 0, 6.3, SPINDLE_R, 32);
    ctx.fillStyle = "#0D1B0E";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 0.85 * unitScale;
    ctx.stroke();

    // ---- The frosted glass box, tilted
    for (let b = 0; b < 6; b++) {
      tracePoly(box, BOX_POINTS, (14 * b) / 6);
      ctx.fillStyle = "rgba(176, 244, 34, 0.08)";
      ctx.fill();
      ctx.strokeStyle = "rgba(214, 255, 86, 0.24)";
      ctx.lineWidth = 1.2 * unitScale;
      ctx.stroke();
    }
    const boxTL = project(box, -BOX_W / 2, -BOX_H / 2, 14);
    const boxBR = project(box, BOX_W / 2, BOX_H / 2, 14);

    ctx.save();
    tracePoly(box, BOX_POINTS, 14);
    ctx.clip();
    // Equaliser bars etched near the bottom edge
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const bx = -64 + i * 16;
      const wave = reducedMotion ? 6 : 4 + Math.abs(Math.sin(t * (isPlaying ? 6.4 : 2.6) + i * 0.78)) * (isPlaying ? 13 : 6);
      const b1 = project(box, bx, 84, 14.05);
      const b2 = project(box, bx, 84 - wave, 14.05);
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
    }
    ctx.strokeStyle = isPlaying ? "rgba(20, 56, 12, 0.42)" : "rgba(20, 56, 12, 0.28)";
    ctx.lineWidth = 2.2 * unitScale;
    ctx.lineCap = "round";
    ctx.stroke();
    // A glint that sweeps across the glass
    const sweep = reducedMotion ? 0.32 : ((t * 0.18) % 1.65) - 0.32;
    const sheenX = boxTL.x + (boxBR.x - boxTL.x) * sweep;
    const sheenW = (boxBR.x - boxTL.x) * 0.34;
    const sheen = ctx.createLinearGradient(sheenX - sheenW, boxTL.y, sheenX + sheenW, boxBR.y);
    sheen.addColorStop(0, "rgba(248, 255, 220, 0)");
    sheen.addColorStop(0.5, "rgba(248, 255, 220, 0.26)");
    sheen.addColorStop(1, "rgba(248, 255, 220, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(
      Math.min(boxTL.x, boxBR.x) - 120,
      Math.min(boxTL.y, boxBR.y) - 120,
      Math.abs(boxBR.x - boxTL.x) + 240,
      Math.abs(boxBR.y - boxTL.y) + 240,
    );
    ctx.restore();

    // Bright rim, catching the light top left
    tracePoly(box, BOX_POINTS, 14);
    const rim = ctx.createLinearGradient(boxTL.x, boxTL.y, boxBR.x, boxBR.y);
    rim.addColorStop(0, "rgba(255, 255, 255, 0.92)");
    rim.addColorStop(0.42, "rgba(208, 255, 80, 0.52)");
    rim.addColorStop(1, "rgba(118, 196, 22, 0.30)");
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.65 * unitScale;
    ctx.stroke();

    // ---- The play button, centred on the glass box
    const ao = project(box, 2.5, 3.5, 14.1);
    traceCircle(box, 2.5, 3.5, 14.1, MED_R * 1.15, 48);
    const aoGradient = ctx.createRadialGradient(ao.x, ao.y, MED_R * 0.42 * ao.s, ao.x, ao.y, MED_R * 1.16 * ao.s);
    aoGradient.addColorStop(0, "rgba(8, 22, 9, 0.56)");
    aoGradient.addColorStop(0.72, "rgba(10, 26, 10, 0.24)");
    aoGradient.addColorStop(1, "rgba(10, 26, 10, 0)");
    ctx.fillStyle = aoGradient;
    ctx.fill();

    const medTopZ = MED_TOP_Z + pressZ;
    for (let m = 0; m < 7; m++) {
      const c = Math.round(14 + m * 1.5);
      traceCircle(box, 0, 0, 14 + ((medTopZ - 14) * m) / 7, MED_R, 52);
      ctx.fillStyle = `rgb(${c}, ${c + 15}, ${c + 3})`;
      ctx.fill();
    }
    const med = project(box, 0, 0, medTopZ);
    medX = med.x;
    medY = med.y;
    medR = MED_R * med.s;
    traceCircle(box, 0, 0, medTopZ, MED_R, 56);
    const medFace = ctx.createRadialGradient(med.x - MED_R * 0.34 * med.s, med.y - MED_R * 0.34 * med.s, 3 * med.s, med.x, med.y, MED_R * med.s);
    medFace.addColorStop(0, "#254527");
    medFace.addColorStop(0.58, "#142415");
    medFace.addColorStop(1, "#0C180D");
    ctx.fillStyle = medFace;
    ctx.fill();
    ctx.strokeStyle = isPlaying ? "rgba(216, 255, 76, 0.65)" : "rgba(185, 255, 30, 0.36)";
    ctx.lineWidth = 1.35 * unitScale;
    ctx.stroke();

    // Pulse rings from a press
    for (let i = pulses.length - 1; i >= 0; i--) {
      const pulse = pulses[i];
      pulse.progress += dt * 1.4;
      if (pulse.progress >= 1) {
        pulses.splice(i, 1);
        continue;
      }
      const ease = 1 - Math.pow(1 - pulse.progress, 3);
      traceCircle(box, 0, 0, 24.2, MED_R * (1 + ease * 1.35), 52);
      ctx.strokeStyle = `rgba(185, 255, 30, ${((1 - pulse.progress) * 0.88).toFixed(3)})`;
      ctx.lineWidth = 2.4 * (1 - pulse.progress * 0.5) * unitScale;
      ctx.stroke();
    }

    tracePoly(box, PLAY_POINTS, medTopZ + 0.4);
    ctx.fillStyle = isPlaying ? "#D8FF52" : "#B9FF1E";
    ctx.shadowColor = isPlaying ? "rgba(216, 255, 82, 0.68)" : "rgba(185, 255, 30, 0.38)";
    ctx.shadowBlur = (isPlaying ? 16 : 7) * unitScale;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(246, 255, 210, 0.45)";
    ctx.lineWidth = 0.85 * unitScale;
    ctx.stroke();
  }

  // ---------------------------------------------------------------- scheduling

  function loop(now: number) {
    render(now);
    frame = requestAnimationFrame(loop);
  }

  /** With reduced motion nothing animates, so the sculpture is drawn only when something changes. */
  function requestRender() {
    if (!reducedMotion || frame || destroyed) return;
    frame = requestAnimationFrame((now) => {
      frame = 0;
      render(now);
    });
  }

  // ---------------------------------------------------------------- interaction

  function toggle() {
    isPlaying = !isPlaying;
    onPlayingChange?.(isPlaying);
    if (!reducedMotion) {
      pressVel = -5.4;
      pulses.push({ progress: 0 });
    }
    requestRender();
  }

  function reset() {
    dragYawOffset = 0;
    dragPitchOffset = 0;
    hoverYawOffset = 0;
    hoverPitchOffset = 0;
    if (!reducedMotion) {
      velYaw = (HERO_YAW - curYaw) * 0.2;
      velPitch = (HERO_PITCH - curPitch) * 0.2;
      pressVel = -3.4;
      pulses.push({ progress: 0 });
    }
    requestRender();
  }

  function stagePoint(event: PointerEvent) {
    const rect = stage.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onWindowPointerMove(event: PointerEvent) {
    if (reducedMotion || isDragging || event.pointerType !== "mouse") return;
    hoverYawOffset = (event.clientX / window.innerWidth - 0.5) * 22 * DEG;
    hoverPitchOffset = -(event.clientY / window.innerHeight - 0.5) * 14 * DEG;
    const p = stagePoint(event);
    slot.style.cursor = Math.hypot(p.x - medX, p.y - medY) <= medR * 1.25 ? "pointer" : "grab";
  }

  function onPointerLeaveWindow() {
    hoverYawOffset = 0;
    hoverPitchOffset = 0;
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    isDragging = true;
    dragMoved = 0;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    slot.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (!isDragging) return;
    const dx = event.clientX - dragStartX;
    const dy = event.clientY - dragStartY;
    // Measured even when nothing moves (reduced motion), so a drag is never taken for a tap.
    dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
    if (reducedMotion) return;
    // An inline cursor outranks the stylesheet's :active rule, so set "grabbing" here.
    if (event.pointerType === "mouse" && dragMoved >= 9) slot.style.cursor = "grabbing";
    dragYawOffset = clamp(dx * 0.0046, -26 * DEG, 26 * DEG);
    dragPitchOffset = clamp(-dy * 0.0036, -18 * DEG, 18 * DEG);
  }

  function onPointerUp(event: PointerEvent) {
    if (!isDragging) return;
    isDragging = false;
    slot.style.cursor = "";
    // A tap (not a drag) near the sculpture toggles play.
    if (event.type === "pointerup" && dragMoved < 9) {
      const p = stagePoint(event);
      const nearButton = Math.hypot(p.x - medX, p.y - medY) <= medR * 1.45;
      const nearSculpture = Math.hypot(p.x - originX, p.y - originY) <= 190 * unitScale;
      if (nearButton || nearSculpture) toggle();
    }
    dragYawOffset = 0;
    dragPitchOffset = 0;
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      // Holding the key down would flip the spin on and off.
      if (!event.repeat) toggle();
    }
  }

  window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeaveWindow);
  slot.addEventListener("pointerdown", onPointerDown);
  slot.addEventListener("pointermove", onPointerMove);
  slot.addEventListener("pointerup", onPointerUp);
  slot.addEventListener("pointercancel", onPointerUp);
  slot.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", requestRender, { passive: true });
  const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(requestRender);
  resizeObserver?.observe(stage);
  resizeObserver?.observe(slot);
  // Web fonts can move the slot once they load.
  void document.fonts?.ready.then(requestRender);

  // First frame straight away, so the sculpture is there on the first paint after loading.
  if (reducedMotion) {
    render(performance.now());
  } else {
    loop(performance.now());
  }
  canvas.dataset.ready = "true";

  return {
    toggle,
    reset,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("pointermove", onWindowPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeaveWindow);
      slot.removeEventListener("pointerdown", onPointerDown);
      slot.removeEventListener("pointermove", onPointerMove);
      slot.removeEventListener("pointerup", onPointerUp);
      slot.removeEventListener("pointercancel", onPointerUp);
      slot.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", requestRender);
      resizeObserver?.disconnect();
      // Hidden pages stay in the DOM; give the canvas memory back until the page is shown again.
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
