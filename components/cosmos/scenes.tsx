"use client";

import { GpuCanvas, type RendererFactory } from "./gpu-canvas";

// Module-level loaders keep each renderer in its own chunk, fetched only in
// browsers that can run it.
const loadPrism: RendererFactory = () => import("./prism/renderer");
const loadDeepField: RendererFactory = () => import("./deep-field/renderer");
const loadBlackHole: RendererFactory = () => import("./black-hole/renderer");

/** Act one: a white beam meets a prism and leaves as a spectrum. */
export function PrismScene({ className }: { className?: string }) {
  return (
    <GpuCanvas
      load={loadPrism}
      className={className}
      fallback={
        <>
        <svg className="absolute inset-0 hidden size-full md:block" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="fan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff4d4d" />
              <stop offset="0.2" stopColor="#ffa94d" />
              <stop offset="0.4" stopColor="#ffe14d" />
              <stop offset="0.6" stopColor="#4dff88" />
              <stop offset="0.8" stopColor="#4dc3ff" />
              <stop offset="1" stopColor="#9a6bff" />
            </linearGradient>
            <filter id="soft">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <line x1="0" y1="520" x2="1135" y2="400" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" filter="url(#soft)" />
          <line x1="0" y1="520" x2="1135" y2="400" stroke="#fff" strokeWidth="1.5" />
          <polygon points="1235,412 1600,520 1600,700" fill="url(#fan)" opacity="0.55" filter="url(#soft)" />
          <polygon points="1210,170 1380,465 1040,465" fill="#0f1116" stroke="#cfd6e4" strokeOpacity="0.6" strokeWidth="1.5" />
        </svg>
        {/* Phones: prism above the headline, beam clear of the text. */}
        <svg className="absolute inset-x-0 top-0 h-[45%] w-full md:hidden" viewBox="0 0 400 360" preserveAspectRatio="xMidYMin slice">
          <defs>
            <linearGradient id="fan-m" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff4d4d" />
              <stop offset="0.2" stopColor="#ffa94d" />
              <stop offset="0.4" stopColor="#ffe14d" />
              <stop offset="0.6" stopColor="#4dff88" />
              <stop offset="0.8" stopColor="#4dc3ff" />
              <stop offset="1" stopColor="#9a6bff" />
            </linearGradient>
            <filter id="soft-m">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <line x1="0" y1="250" x2="170" y2="235" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.2" />
          <polygon points="285,235 400,280 400,330" fill="url(#fan-m)" opacity="0.5" filter="url(#soft-m)" />
          <polygon points="225,70 310,300 140,300" fill="#0f1116" stroke="#cfd6e4" strokeOpacity="0.6" strokeWidth="1" />
        </svg>
        </>
      }
    />
  );
}

/** Act three: a flight through layered nebula, driven by scroll. */
export function DeepFieldScene({ className }: { className?: string }) {
  return <GpuCanvas load={loadDeepField} className={className} fallback={<div className="deepfield-fallback absolute inset-0" />} />;
}

/** Act four: the event horizon. */
export function BlackHoleScene({ className }: { className?: string }) {
  return <GpuCanvas load={loadBlackHole} className={className} fallback={<div className="blackhole-fallback absolute inset-0" />} />;
}
