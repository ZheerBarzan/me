"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { journey } from "@/lib/content";
import { cn } from "@/lib/utils";

// Every year the journey touches, oldest first, plus where it's heading.
const years = [...new Set(journey.flatMap((e) => e.period.match(/\d{4}/g) ?? []))].sort().concat("Now");

// Depth 0 is far (small, faint, slow), 1 is near (big, bright, fast).
const layout = [
  { x: "4%", top: "4%", depth: 0.25 },
  { x: "58%", top: "14%", depth: 0.75 },
  { x: "14%", top: "27%", depth: 0.5 },
  { x: "66%", top: "40%", depth: 0.3 },
  { x: "6%", top: "53%", depth: 0.9 },
  { x: "52%", top: "64%", depth: 0.45 },
  { x: "22%", top: "76%", depth: 0.35 },
  { x: "60%", top: "88%", depth: 0.65 },
];

/**
 * Large, faint years from the timeline floating at different depths behind
 * it. Each drifts at a speed set by its depth as the section scrolls, so the
 * nearer ones slide past the farther ones.
 */
export function ParallaxYears({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}>
      {years.map((year, i) => {
        const spot = layout[i % layout.length];
        return <Year key={year} year={year} progress={scrollYProgress} still={Boolean(reduce)} {...spot} />;
      })}
    </div>
  );
}

function Year({
  year,
  progress,
  still,
  x,
  top,
  depth,
}: {
  year: string;
  progress: MotionValue<number>;
  still: boolean;
  x: string;
  top: string;
  depth: number;
}) {
  const distance = 120 + depth * 520;
  const y = useTransform(progress, [0, 1], still ? [0, 0] : [distance, -distance]);
  const scale = useTransform(progress, [0, 1], still ? [1, 1] : [0.94, 1.06 + depth * 0.1]);
  return (
    <motion.span
      className="absolute font-medium tracking-[-0.06em] text-white tabular-nums"
      style={{
        left: x,
        top,
        y,
        scale,
        fontSize: `${8 + depth * 14}vw`,
        lineHeight: 1,
        opacity: 0.02 + depth * 0.035,
        filter: depth < 0.4 ? `blur(${(0.4 - depth) * 10}px)` : undefined,
      }}
    >
      {year}
    </motion.span>
  );
}
