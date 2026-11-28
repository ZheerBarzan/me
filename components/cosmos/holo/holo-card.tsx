"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { CardLettering } from "./runtime";

/**
 * A project as a holographic card. The WebGPU card carries the project's
 * lettering itself; until it's ready (or without WebGPU) a CSS card with the
 * same layout stands in.
 */
export function HoloCard({ href, lettering, className }: { href: string; lettering: CardLettering; className?: string }) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const { index, name, platforms, summary, stack } = lettering;

  useEffect(() => {
    const canvas = canvasRef.current;
    const link = linkRef.current;
    if (!canvas || !link || !("gpu" in navigator)) return;
    let cancelled = false;
    let card: { dispose(): void } | undefined;
    import("./runtime")
      .then(({ createHoloCard }) => {
        if (cancelled) return;
        const created = createHoloCard(canvas, link, { index, name, platforms, summary, stack });
        card = created;
        return created.ready.then(() => !cancelled && requestAnimationFrame(() => requestAnimationFrame(() => setLive(true))));
      })
      .catch((error: unknown) => console.warn("Holographic card unavailable, showing the fallback.", error));
    return () => {
      cancelled = true;
      card?.dispose();
    };
  }, [index, name, platforms, summary, stack]);

  return (
    <Link ref={linkRef} href={href} className={cn("group relative block aspect-[3/4] w-full", className)} aria-label={`${name}: ${summary}`}>
      {/* Fallback card, also the first paint. */}
      <div
        aria-hidden="true"
        className={cn(
          "holo-fallback absolute inset-[6.7%_9.4%] flex flex-col justify-between rounded-[18px] p-[7%] transition-opacity duration-700",
          live ? "opacity-0" : "opacity-100"
        )}
      >
        <div className="flex justify-between font-mono text-[10px] tracking-wide text-white/60 uppercase">
          <span>{index} / Work</span>
          <span>{platforms}</span>
        </div>
        <svg viewBox="0 0 100 87" className="mx-auto w-[60%] text-white/25">
          <polygon points="50,2 98,85 2,85" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </svg>
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-medium tracking-[-0.02em] text-white/85">{name}</span>
          <span className="line-clamp-2 text-xs leading-snug text-white/50">{summary}</span>
          <span className="mt-2 font-mono text-[9px] tracking-wide text-white/40 uppercase">{stack}</span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn("absolute inset-0 block size-full transition-opacity duration-700", live ? "opacity-100" : "opacity-0")}
      />
    </Link>
  );
}
