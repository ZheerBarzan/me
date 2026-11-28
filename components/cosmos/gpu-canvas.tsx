"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CanvasRenderer {
  ready: Promise<unknown>;
  dispose(): void;
}

export type RendererFactory = () => Promise<{
  createRenderer(options: { canvas: HTMLCanvasElement }): CanvasRenderer;
}>;

/**
 * Hosts one vgpu renderer on a canvas. The renderer module is only loaded in
 * browsers with WebGPU; everyone else (and everyone, until the first frame is
 * ready) sees `fallback`, so the page never shows an empty box.
 */
export function GpuCanvas({
  load,
  fallback,
  className,
  label,
}: {
  load: RendererFactory;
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
    load()
      .then((module) => {
        if (cancelled) return;
        renderer = module.createRenderer({ canvas });
        return renderer.ready.then(() => {
          // Give the first frame a moment to land before fading in.
          if (!cancelled) requestAnimationFrame(() => requestAnimationFrame(() => setLive(true)));
        });
      })
      .catch((error: unknown) => {
        console.warn("WebGPU effect unavailable, showing the fallback.", error);
        if (!cancelled) setLive(false);
        renderer?.dispose();
      });
    return () => {
      cancelled = true;
      renderer?.dispose();
    };
  }, [load]);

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
