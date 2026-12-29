import type { Gpu } from "vgpu";
import { watchCanvas } from "@/components/canvas-loop";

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
    const [{ init, effect, surface, frameLoop, clock }, { default: shader }] = await Promise.all([
      import("vgpu"),
      import("./prism.wgsl"),
    ]);
    const context = await init();
    if (disposed) {
      context.dispose();
      return;
    }
    gpu = context;
    const output = surface(context, canvas, { dpr: [1, 1.75] });
    const prism = effect(context, shader);
    await prism.compile(output);
    if (disposed) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let targetY = 0;
    let steer = 0;
    const onMove = (event: PointerEvent) => {
      targetY = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      if (reduce && targetY !== steer) loop.wake();
    };

    const time = clock(context);
    let intro = reduce ? 1 : 0;
    const loop = watchCanvas(canvas, reduce, (pause) =>
      frameLoop(
        context,
        (frame) => {
          const dt = Math.min(time.deltaTime, 0.1);
          intro = Math.min(1, intro + dt / 1.6);
          steer += (targetY - steer) * Math.min(1, dt * 3);
          if (reduce && Math.abs(targetY - steer) < 0.0001) {
            steer = targetY;
            pause();
          }
          const width = canvas.width;
          const height = Math.max(canvas.height, 1);
          const aspect = width / height;
          const wide = aspect > 1.05;
          prism.set({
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
          });
          frame.pass(output, prism);
        },
        { fps: reduce ? 10 : 60 }
      )
    );
    window.addEventListener("pointermove", onMove, { passive: true });

    cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      loop.dispose();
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
