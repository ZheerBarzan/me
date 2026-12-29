import type { FrameLoopHandle } from "vgpu";

/**
 * Animated scenes run continuously while visible. When time is frozen, the
 * renderer can stop after its final pass and wake on input or a size change.
 */
export function watchCanvas(
  canvas: HTMLCanvasElement,
  reduce: boolean,
  start: (pause: () => void) => FrameLoopHandle
) {
  let visible = false;
  let disposed = false;
  let loop: FrameLoopHandle | undefined;
  const pause = () => {
    loop?.stop();
    loop = undefined;
  };
  const wake = () => {
    if (visible && !loop) loop = start(pause);
  };
  const visibility = new IntersectionObserver((entries) => {
    if (disposed) return;
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) wake();
    else pause();
  });
  visibility.observe(canvas);

  // vgpu checks the surface size at frame start. A sleeping scene needs a
  // frame for CSS resizes and for moves between displays with different DPRs.
  let resize: ResizeObserver | undefined;
  let resolution: MediaQueryList | undefined;
  const watchResolution = () => {
    if (disposed) return;
    resolution = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    resolution.addEventListener?.("change", watchResolution, { once: true });
    wake();
  };
  if (reduce) {
    if (typeof ResizeObserver !== "undefined") {
      resize = new ResizeObserver(wake);
      resize.observe(canvas);
    } else {
      window.addEventListener("resize", wake);
    }
    watchResolution();
  }

  return {
    get visible() {
      return visible;
    },
    wake,
    dispose() {
      disposed = true;
      visible = false;
      visibility.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", wake);
      resolution?.removeEventListener?.("change", watchResolution);
      pause();
    },
  };
}
