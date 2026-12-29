import shader from "./prism.wgsl";
import rayShader from "./rays.wgsl";
import type { Gpu } from "vgpu";

/**
 * Hero prism. Lays the prism out to suit the canvas shape (right of the text
 * on wide screens, above it on phones), steers the incoming beam with the
 * pointer, and only renders while on screen.
 */
export function createRenderer({ canvas }: { canvas: HTMLCanvasElement }) {
  let disposed = false;
  let gpu: Gpu | undefined;
  let cleanup = () => {};

  const ready = (async () => {
    const { init, effect, surface, frameLoop, clock, target } = await import("vgpu");
    if (disposed) return;
    const context = await init();
    if (disposed) {
      context.dispose();
      return;
    }
    gpu = context;
    const output = surface(context, canvas, { dpr: [1, 1.75] });
    // One texel per wavelength (SAMPLES in geometry.wgsl). Preserve f32 precision.
    const rays = target(context, {
      size: [24, 1],
      colors: [{ format: "rgba32float" }, { format: "rgba32float" }],
    });
    const trace = effect(context, rayShader);
    const prism = effect(context, shader);
    prism.set({ paths: rays.colors[0], tints: rays.colors[1] });
    await Promise.all([trace.compile(rays), prism.compile(output)]);
    if (disposed) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetY = 0;
    let steer = 0;
    const onMove = (event: PointerEvent) => {
      targetY = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const time = clock(context);
    let intro = reduce ? 1 : 0;
    let loop: { stop(): void } | undefined;
    const run = () => {
      loop?.stop();
      loop = frameLoop(
        context,
        (frame) => {
          const dt = Math.min(time.deltaTime, 0.1);
          intro = Math.min(1, intro + dt / 1.6);
          steer += (targetY - steer) * Math.min(1, dt * 3);
          const width = canvas.width;
          const height = Math.max(canvas.height, 1);
          const aspect = width / height;
          const wide = aspect > 1.05;
          const uniforms = {
            params: {
              resolution: [width, height],
              center: wide ? [aspect * 0.4, 0.12] : [aspect * 0.12, 0.64],
              radius: wide ? Math.min(0.62, aspect * 0.24) : 0.28,
              rotation: 0,
              slope: 0.1 - steer * 0.12,
              entry: 0.45,
              time: reduce ? 4 : time.time,
              intro: 1 - Math.pow(1 - intro, 3),
            },
          };
          trace.set(uniforms);
          prism.set(uniforms);
          frame.pass(rays, trace);
          frame.pass(output, prism);
        },
        { fps: reduce ? 10 : 60 }
      );
    };
    const pause = () => {
      loop?.stop();
      loop = undefined;
    };
    const visibility = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? run() : pause()));
    visibility.observe(canvas);

    cleanup = () => {
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      pause();
    };
  })();

  return {
    ready,
    dispose() {
      if (disposed) return;
      disposed = true;
      cleanup();
      gpu?.dispose();
    },
  };
}
