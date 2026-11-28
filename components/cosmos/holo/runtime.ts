// Holographic project cards. Every card on the page shares one WebGPU device
// and one frame loop; a card only redraws while its tilt or light is still
// moving, so a page of idle cards costs nothing.
// Card input and easing follow the vgpu "Holographic Card" example (MIT).

import type { Effect, Gpu, Surface } from "vgpu";

export interface CardLettering {
  index: string;
  name: string;
  platforms: string;
  summary: string;
  stack: string;
}

interface Card {
  surface: Surface;
  shader: Effect;
  visible: boolean;
  dirty: boolean;
  pointer: [number, number];
  targetHover: number;
  hover: number;
  tilt: [number, number];
  light: [number, number];
}

const LETTERING_SIZE = [1024, 1456] as const;

let runtime: Promise<{ gpu: Gpu; vgpu: typeof import("vgpu"); shader: import("@vgpu/wgsl").ShaderSource }> | undefined;
const cards = new Set<Card>();
let loopStarted = false;

function getRuntime() {
  runtime ??= (async () => {
    const [vgpu, { default: shader }] = await Promise.all([import("vgpu"), import("./holo-card.wgsl")]);
    const gpu = await vgpu.init();
    return { gpu, vgpu, shader };
  })();
  return runtime;
}

/** Draws the card's text into a single-channel mask matching the shader's card space. */
function letteringPixels(text: CardLettering): Uint8Array<ArrayBuffer> {
  const [w, h] = LETTERING_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const sans = getComputedStyle(document.body).getPropertyValue("--font-sans").trim() || "system-ui";
  const mono = getComputedStyle(document.body).getPropertyValue("--font-geist-mono").trim() || "ui-monospace";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";

  ctx.font = `500 30px ${mono}`;
  ctx.fillText(`${text.index} / WORK`, 84, 132);
  ctx.textAlign = "right";
  ctx.fillText(text.platforms.toUpperCase(), w - 84, 132);
  ctx.textAlign = "left";

  ctx.font = `500 96px ${sans}`;
  ctx.fillText(text.name, 80, 1150, w - 160);

  ctx.font = `400 36px ${sans}`;
  ctx.globalAlpha = 0.7;
  wrap(ctx, text.summary, 84, 1220, w - 168, 48, 2);
  ctx.globalAlpha = 0.55;
  ctx.font = `400 26px ${mono}`;
  ctx.fillText(text.stack.toUpperCase(), 84, 1370, w - 168);
  ctx.globalAlpha = 1;

  const rgba = ctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4];
  return mask;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lineHeight: number, lines: number) {
  const words = text.split(" ");
  let line = "";
  let row = 0;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(row === lines - 1 ? `${line}…` : line, x, y + row * lineHeight);
      row++;
      line = word;
      if (row >= lines) return;
    } else {
      line = next;
    }
  }
  if (row < lines) ctx.fillText(line, x, y + row * lineHeight);
}

function ensureLoop(gpu: Gpu, vgpu: typeof import("vgpu")) {
  if (loopStarted) return;
  loopStarted = true;
  const time = vgpu.clock(gpu);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  vgpu.frameLoop(gpu, (frame) => {
    const dt = Math.min(time.deltaTime, 0.1);
    const blend = reduce.matches ? 1 : 1 - Math.exp(-10 * dt);
    for (const card of cards) {
      if (!card.visible) continue;
      const [px, py] = card.pointer;
      const targetX = reduce.matches ? 0 : Math.max(-1, Math.min(1, px)) * 0.16 * card.targetHover;
      const targetY = reduce.matches ? 0 : -Math.max(-1, Math.min(1, py)) * 0.12 * card.targetHover;
      const before = card.tilt[0] + card.tilt[1] + card.hover + card.light[0] + card.light[1];
      card.tilt[0] += (targetX - card.tilt[0]) * blend;
      card.tilt[1] += (targetY - card.tilt[1]) * blend;
      card.hover += (card.targetHover - card.hover) * blend;
      if (card.targetHover > 0) {
        card.light[0] += (px - card.light[0]) * blend;
        card.light[1] += (py - card.light[1]) * blend;
      }
      const after = card.tilt[0] + card.tilt[1] + card.hover + card.light[0] + card.light[1];
      if (!card.dirty && Math.abs(after - before) < 1e-5) continue;
      card.dirty = false;
      card.shader.set({ params: { resolution: card.surface.size, tilt: card.tilt, pointer: card.light, hover: card.hover } });
      frame.pass(card.surface, card.shader);
    }
  });
}

/** Mounts a holographic card on `canvas`, driven by pointer movement over `input`. */
export function createHoloCard(canvas: HTMLCanvasElement, input: HTMLElement, text: CardLettering) {
  let disposed = false;
  let teardown = () => {};

  const ready = (async () => {
    await document.fonts.ready;
    const { gpu, vgpu, shader: source } = await getRuntime();
    if (disposed) return;
    const surface = vgpu.surface(gpu, canvas, { dpr: [1, 2] });
    const lettering = vgpu.texture(gpu, {
      kind: "2d",
      size: LETTERING_SIZE,
      format: "r8unorm",
      usage: ["texture_binding", "copy_dst"],
      label: `lettering-${text.name}`,
    });
    gpu.gpu.queue.writeTexture({ texture: lettering.gpu }, letteringPixels(text), { bytesPerRow: LETTERING_SIZE[0] }, [...LETTERING_SIZE, 1]);
    const shader = vgpu.effect(gpu, source, {
      label: `holo-${text.name}`,
      set: {
        params: { resolution: surface.size, tilt: [0, 0], pointer: [0.2, -0.25], hover: 0 },
        lettering,
        linear: vgpu.sampler(gpu, { minFilter: "linear", magFilter: "linear" }),
      },
    });
    await shader.compile(surface);
    if (disposed) {
      surface.dispose();
      shader.dispose();
      lettering.dispose?.();
      return;
    }

    const card: Card = {
      surface,
      shader,
      visible: false,
      dirty: true,
      pointer: [0, 0],
      targetHover: 0,
      hover: 0,
      tilt: [0, 0],
      light: [0.2, -0.25],
    };

    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return;
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.height, rect.width * 1.35);
      // Map into the shader's card coordinates; reveal the foil as the pointer nears the card.
      const x = ((event.clientX - rect.left - rect.width / 2) / Math.max(1, scale)) * (2.1 / 0.64);
      const y = ((event.clientY - rect.top - rect.height / 2) / Math.max(1, scale)) * (2.1 / 0.91);
      card.pointer = [x, y];
      const dx = (Math.max(0, Math.abs(x) - 1) * scale * 0.64) / 2.1;
      const dy = (Math.max(0, Math.abs(y) - 1) * scale * 0.91) / 2.1;
      const reach = (Math.max(1, scale) * 1.28) / 2.1;
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
      card.targetHover = near * near * (3 - 2 * near);
    };
    const leave = () => {
      card.targetHover = 0;
    };
    input.addEventListener("pointermove", move, { passive: true });
    input.addEventListener("pointerdown", move, { passive: true });
    input.addEventListener("pointerleave", leave);
    input.addEventListener("pointercancel", leave);
    const unsubscribe = surface.onResize(() => {
      card.dirty = true;
    });
    const visibility = new IntersectionObserver(([entry]) => {
      card.visible = Boolean(entry?.isIntersecting);
      card.dirty = true;
    });
    visibility.observe(canvas);

    cards.add(card);
    ensureLoop(gpu, vgpu);

    teardown = () => {
      cards.delete(card);
      visibility.disconnect();
      unsubscribe();
      input.removeEventListener("pointermove", move);
      input.removeEventListener("pointerdown", move);
      input.removeEventListener("pointerleave", leave);
      input.removeEventListener("pointercancel", leave);
      shader.dispose();
      surface.dispose();
    };
  })();

  return {
    ready,
    dispose() {
      disposed = true;
      teardown();
    },
  };
}
