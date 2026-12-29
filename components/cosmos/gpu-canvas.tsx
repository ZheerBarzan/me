"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CanvasRenderer {
  ready: Promise<unknown>;
  dispose(): void;
}

export type RendererFactory = () => Promise<{
  createRenderer(options: { canvas: HTMLCanvasElement; onError(error: unknown): void }): CanvasRenderer;
}>;

/**
 * Hosts one vgpu renderer on a canvas. The renderer module is only loaded in
 * browsers with WebGPU; everyone else (and everyone, until the first frame is
 * ready) sees `fallback`, so the page never shows an empty box.
 */
export function GpuCanvas({
  load,
  defer = false,
  fallback,
  className,
  label,
}: {
  load: RendererFactory;
  defer?: boolean;
  fallback?: ReactNode;
  className?: string;
  label?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !("gpu" in navigator)) return;
    let cancelled = false;
    let renderer: CanvasRenderer | undefined;
    let observer: IntersectionObserver | undefined;
    let fadeFrame = 0;

    const showFallback = (error: unknown) => {
      if (cancelled) return;
      console.warn("WebGPU effect unavailable, showing the fallback.", error);
      cancelAnimationFrame(fadeFrame);
      setLive(false);
      renderer?.dispose();
    };

    const start = async () => {
      try {
        const { createRenderer } = await load();
        if (cancelled) return;
        renderer = createRenderer({ canvas, onError: showFallback });
        await renderer.ready;
        if (cancelled) return;
        // Give the first frame a moment to land before fading in.
        fadeFrame = requestAnimationFrame(() => {
          fadeFrame = requestAnimationFrame(() => setLive(true));
        });
      } catch (error) {
        showFallback(error);
      }
    };

    if (defer && typeof IntersectionObserver !== "undefined") {
      // Start once, with room to fetch and compile shaders before scrolling into view.
      observer = new IntersectionObserver((entries) => {
        if (cancelled || !observer || !entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        observer = undefined;
        void start();
      }, { rootMargin: "900px 0px" });
      observer.observe(canvas);
    } else {
      void start();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      cancelAnimationFrame(fadeFrame);
      renderer?.dispose();
    };
  }, [load, defer]);

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden={label ? undefined : true}>
      {fallback && <div className={cn("absolute inset-0 transition-opacity duration-1000", live ? "opacity-0" : "opacity-100")}>{fallback}</div>}
      <canvas
        ref={canvasRef}
        role={label ? "img" : undefined}
        aria-label={label}
        className={cn("absolute inset-0 block size-full transition-opacity duration-[1200ms] ease-out", live ? "opacity-100" : "opacity-0")}
      />
    </div>
  );
}
