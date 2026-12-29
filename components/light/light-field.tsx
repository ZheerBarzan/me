"use client";

import { useEffect, useRef, useState } from "react";
import { watchCanvas } from "@/components/canvas-loop";
import { cn } from "@/lib/utils";

type Vec2 = [number, number];

/**
 * A living backdrop rendered with vgpu (WebGPU). The shader lives in
 * light-field.wgsl; this component only feeds it time, size and the pointer.
 *
 * Where WebGPU isn't available (or fails), a CSS gradient with the same
 * palette stays in place, so the page never looks broken. The loop pauses
 * while the canvas is off screen, and holds a still frame for reduced motion.
 */
export function LightField({
  focus = [0.35, -0.1],
  fade = 1,
  gain = 1,
  className,
}: {
  /** Where the light gathers, in centred space (x scaled by aspect). */
  focus?: Vec2;
  /** How strongly the field fades into the page at the bottom. */
  fade?: number;
  gain?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [fx, fy] = focus;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !("gpu" in navigator)) return;

    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      const [{ init, effect, surface, frameLoop, clock }, { default: shader }] = await Promise.all([
        import("vgpu"),
        import("./light-field.wgsl"),
      ]);
      const gpu = await init();
      if (disposed) {
        gpu.dispose();
        return;
      }
      try {
        const output = surface(gpu, canvas, { dpr: [1, 1.5] });
        const field = effect(gpu, shader);
        await field.compile(output);
        if (disposed) {
          gpu.dispose();
          return;
        }

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const time = clock(gpu);

        // Pointer, eased toward its target each frame; energy decays when still.
        const target: Vec2 = [0.7, 0.35];
        const pointer: Vec2 = [0.7, 0.35];
        let energy = 0;
        let lastMove = 0;
        const onMove = (event: PointerEvent) => {
          if (!loop.visible) return;
          const rect = canvas.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          if (y < -0.2 || y > 1.2) return;
          const speed = Math.hypot(x - target[0], y - target[1]);
          target[0] = x;
          target[1] = y;
          energy = Math.min(1, energy + speed * 6);
          lastMove = performance.now();
          if (reduce && speed > 0) loop.wake();
        };

        const loop = watchCanvas(canvas, reduce, (pause) =>
          frameLoop(
            gpu,
            (frame) => {
              const k = Math.min(1, time.deltaTime * 4);
              pointer[0] += (target[0] - pointer[0]) * k;
              pointer[1] += (target[1] - pointer[1]) * k;
              if (performance.now() - lastMove > 120) energy *= 1 - Math.min(1, time.deltaTime * 1.6);
              if (reduce && energy < 0.0001 && Math.hypot(target[0] - pointer[0], target[1] - pointer[1]) < 0.0001) {
                pointer[0] = target[0];
                pointer[1] = target[1];
                energy = 0;
                pause();
              }
              field.set({
                params: {
                  resolution: [canvas.width, canvas.height],
                  pointer,
                  focus: [fx, fy],
                  time: reduce ? 18 : 18 + time.time,
                  energy,
                  fade,
                  gain,
                },
              });
              frame.pass(output, field);
            },
            { fps: reduce ? 4 : 60 }
          )
        );
        window.addEventListener("pointermove", onMove, { passive: true });
        setLive(true);

        cleanup = () => {
          window.removeEventListener("pointermove", onMove);
          loop.dispose();
          gpu.dispose();
        };
      } catch (error) {
        gpu.dispose();
        throw error;
      }
    };

    start().catch(() => setLive(false));
    return () => {
      disposed = true;
      cleanup();
    };
  }, [fx, fy, fade, gain]);

  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {/* Fallback (and first paint): the same palette as the shader, in CSS. */}
      <div
        className="lf-fallback absolute inset-0"
        style={{ "--fx": `${50 + fx * 50}%`, "--fy": `${50 + fy * 100}%`, "--fade": fade } as React.CSSProperties}
      />
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 block size-full transition-opacity duration-[1400ms] ease-out", live ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}
