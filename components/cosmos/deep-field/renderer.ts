import type { Gpu } from "vgpu";

/**
 * Journey backdrop. Reads how far the visitor has scrolled through the
 * enclosing section (and how fast), eases the pointer, and feeds both to the
 * deep-field shader. Only renders while the canvas is on screen.
 */
export function createRenderer({ canvas }: { canvas: HTMLCanvasElement }) {
  let disposed = false;
  let gpu: Gpu | undefined;
  let cleanup = () => {};

  const ready = (async () => {
    const [{ init, effect, surface, frameLoop, clock }, { default: shader }] = await Promise.all([
      import("vgpu"),
      import("./deep-field.wgsl"),
    ]);
    const context = await init();
    if (disposed) {
      context.dispose();
      return;
    }
    gpu = context;
    const output = surface(context, canvas, { dpr: [1, 1.5] });
    const field = effect(context, shader);
    await field.compile(output);
    if (disposed) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const section = canvas.closest("section") ?? canvas;

    const measureProgress = () => {
      const rect = section.getBoundingClientRect();
      const span = rect.height + window.innerHeight;
      return Math.min(1, Math.max(0, (window.innerHeight - rect.top) / Math.max(span, 1)));
    };

    const target: [number, number] = [0, 0];
    const pointer: [number, number] = [0, 0];
    const onMove = (event: PointerEvent) => {
      target[0] = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      target[1] = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const time = clock(context);
    let progress = measureProgress();
    let velocity = 0;
    let intro = reduce ? 1 : 0;
    let loop: { stop(): void } | undefined;

    const run = () => {
      loop?.stop();
      loop = frameLoop(
        context,
        (frame) => {
          const dt = Math.min(Math.max(time.deltaTime, 1e-3), 0.1);
          const next = measureProgress();
          // Ease progress so wheel steps glide; track its speed for the warp.
          const eased = progress + (next - progress) * Math.min(1, dt * 6);
          const instant = (eased - progress) / dt;
          velocity += (instant - velocity) * Math.min(1, dt * 5);
          progress = eased;
          const k = Math.min(1, dt * 3);
          pointer[0] += (target[0] - pointer[0]) * k;
          pointer[1] += (target[1] - pointer[1]) * k;
          intro = Math.min(1, intro + dt / 1.2);
          field.set({
            params: {
              resolution: [canvas.width, canvas.height],
              pointer: reduce ? [0, 0] : pointer,
              progress,
              velocity: reduce ? 0 : velocity,
              time: reduce ? 0 : time.time,
              intro,
            },
          });
          frame.pass(output, field);
        },
        { fps: 60 }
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
