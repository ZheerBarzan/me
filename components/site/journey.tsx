"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { achievements, career, education, type TimelineEntry } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useHydratedReducedMotion } from "./use-reduced-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const newestFirst = (a: TimelineEntry, b: TimelineEntry) => b.sortYear - a.sortYear;

/** Awards belong to the degree earned at the same place. */
function awardFor(entry: TimelineEntry) {
  return achievements.find((award) => award.place === entry.place);
}

/**
 * Journey as two readable columns, Experience and Education, over a calm
 * Motion backdrop: soft spectrum glows and orbit rings that drift at
 * different speeds as the section scrolls past.
 */
export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const experience = [...career].sort(newestFirst);
  const degrees = [...education].sort(newestFirst);

  return (
    <section ref={ref} id="journey" className="relative scroll-mt-24 overflow-hidden">
      <Backdrop progress={scrollYProgress} />
      <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-36">
        <Heading />
        <div className="grid gap-16 md:grid-cols-2 md:gap-10">
          <Column
            icon={<BriefcaseBusiness className="size-4" aria-hidden="true" />}
            title="Experience"
            entries={experience}
            accent="from-[#4dc3ff] via-[#9a6bff] to-transparent"
            glow="#4dc3ff"
          />
          <Column
            icon={<GraduationCap className="size-4" aria-hidden="true" />}
            title="Education"
            entries={degrees}
            accent="from-[#ffd24d] via-[#ff8a5d] to-transparent"
            glow="#ffd24d"
          />
        </div>
      </div>
    </section>
  );
}

function Heading() {
  const reduce = useHydratedReducedMotion();
  return (
    <motion.div
      data-reveal=""
      className="mb-14 grid gap-6 md:mb-20 md:grid-cols-2 md:items-end"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={reduce ? { opacity: 1, y: 0 } : undefined}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.9, ease }}
    >
      <div>
        <p className="eyebrow mb-5">
          <span className="text-[var(--fg)]">03</span> / Journey
        </p>
        <h2 className="text-[clamp(36px,5.4vw,72px)] leading-[0.98] font-medium tracking-[-0.04em] text-balance">Where I&rsquo;ve been.</h2>
      </div>
      <p className="max-w-md text-lg leading-relaxed text-[var(--fg-2)] md:justify-self-end">
        Ranked first in both of my degrees, then into the field: teaching, security software, and now leading IT at AUIS.
      </p>
    </motion.div>
  );
}

function Column({
  icon,
  title,
  entries,
  accent,
  glow,
}: {
  icon: React.ReactNode;
  title: string;
  entries: TimelineEntry[];
  accent: string;
  glow: string;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useHydratedReducedMotion();
  // The rail fills as the column scrolls through the middle of the screen.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg)]">{icon}</span>
        <h3 className="text-xl font-medium tracking-[-0.02em]">{title}</h3>
        <span className="font-mono text-xs text-[var(--fg-3)]">{String(entries.length).padStart(2, "0")}</span>
      </div>

      <ol ref={listRef} className="relative flex flex-col gap-4 pl-8">
        {/* Rail: a faint track, and a coloured fill that follows the scroll. */}
        <span aria-hidden="true" className="absolute top-3 bottom-3 left-[7px] w-px bg-[var(--line)]" />
        <motion.span
          aria-hidden="true"
          className={cn("absolute top-3 bottom-3 left-[7px] w-px origin-top bg-gradient-to-b", accent)}
          style={{ scaleY: reduce ? 1 : fill, boxShadow: `0 0 12px ${glow}` }}
        />
        {entries.map((entry, i) => (
          <Entry key={entry.title + entry.period} entry={entry} index={i} glow={glow} />
        ))}
      </ol>
    </div>
  );
}

function Entry({ entry, index, glow }: { entry: TimelineEntry; index: number; glow: string }) {
  const reduce = useHydratedReducedMotion();
  const award = entry.kind === "education" ? awardFor(entry) : undefined;
  const current = /now/i.test(entry.period);

  return (
    <motion.li
      data-reveal=""
      className="relative"
      initial={reduce ? false : { opacity: 0, x: 24 }}
      animate={reduce ? { opacity: 1, x: 0 } : undefined}
      whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.7, delay: index * 0.06, ease }}
    >
      {/* Node on the rail; lights up once its card is in view. */}
      <motion.span
        aria-hidden="true"
        className="absolute top-6 -left-8 size-[15px] rounded-full border-[3px] border-[var(--bg)]"
        initial={reduce ? false : { backgroundColor: "#2a2e38", boxShadow: "0 0 0 0 transparent" }}
        animate={reduce ? { backgroundColor: glow, boxShadow: `0 0 14px ${glow}` } : undefined}
        whileInView={reduce ? undefined : { backgroundColor: glow, boxShadow: `0 0 14px ${glow}` }}
        viewport={{ once: true, margin: "0px 0px -35% 0px" }}
        transition={reduce ? { duration: 0 } : { duration: 0.5 }}
      />
      <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]/90 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--line-strong)] md:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-[var(--fg-3)]">
          <span>{entry.period}</span>
          {current && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 px-2 py-0.5 text-emerald-400">
              <span className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative size-1.5 rounded-full bg-emerald-400" />
              </span>
              Current
            </span>
          )}
        </div>
        <h4 className="mt-3 text-lg font-medium tracking-[-0.015em] text-[var(--fg)] md:text-xl">{entry.title}</h4>
        <p className="mt-1 text-[var(--fg-2)]">{entry.place}</p>
        <p className="mt-3 leading-relaxed text-[var(--fg-2)]">{entry.description}</p>
        {award && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--violet)]/40 bg-[var(--violet)]/10 px-3 py-1 text-sm">
            <Award className="size-3.5 text-[#c9b2ff]" aria-hidden="true" />
            <span className="text-iridescent font-medium">{award.title}</span>
          </p>
        )}
      </article>
    </motion.li>
  );
}

/**
 * The backdrop: blurred spectrum glows and thin orbit rings. Each layer
 * moves at its own rate against the scroll, so they slide past each other
 * (parallax) without ever competing with the cards.
 */
function Backdrop({ progress }: { progress: MotionValue<number> }) {
  const reduce = useHydratedReducedMotion();
  const still = Boolean(reduce);
  const far = useTransform(progress, [0, 1], still ? [0, 0] : [120, -120]);
  const mid = useTransform(progress, [0, 1], still ? [0, 0] : [260, -260]);
  const near = useTransform(progress, [0, 1], still ? [0, 0] : [420, -420]);
  const spin = useTransform(progress, [0, 1], still ? [0, 0] : [-25, 35]);
  const spinBack = useTransform(progress, [0, 1], still ? [0, 0] : [20, -30]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Glows */}
      <motion.div style={{ y: far }} className="absolute top-[8%] -left-[10%] size-[42rem] rounded-full bg-[#6b5cff]/[0.10] blur-[120px]" />
      <motion.div style={{ y: mid }} className="absolute top-[35%] -right-[12%] size-[36rem] rounded-full bg-[#3ad8f2]/[0.07] blur-[120px]" />
      <motion.div style={{ y: near }} className="absolute bottom-[0%] left-[25%] size-[30rem] rounded-full bg-[#ff7c55]/[0.07] blur-[120px]" />

      {/* Orbit rings */}
      <motion.svg style={{ y: mid, rotate: spin }} viewBox="0 0 800 800" className="absolute top-[4%] -right-[18%] size-[54rem] opacity-60">
        {[390, 320, 250, 180].map((r, i) => (
          <circle key={r} cx="400" cy="400" r={r} fill="none" stroke="white" strokeOpacity={0.05 + i * 0.012} strokeDasharray={i % 2 ? "2 10" : undefined} />
        ))}
        <circle cx="790" cy="400" r="4" fill="#4dc3ff" fillOpacity="0.7" />
        <circle cx="400" cy="150" r="3" fill="#ffd24d" fillOpacity="0.6" />
      </motion.svg>
      <motion.svg style={{ y: far, rotate: spinBack }} viewBox="0 0 800 800" className="absolute -bottom-[14%] -left-[20%] size-[46rem] opacity-50">
        {[380, 290, 200].map((r, i) => (
          <circle key={r} cx="400" cy="400" r={r} fill="none" stroke="white" strokeOpacity={0.045 + i * 0.012} strokeDasharray={i === 1 ? "1 8" : undefined} />
        ))}
        <circle cx="400" cy="20" r="3.5" fill="#9a6bff" fillOpacity="0.7" />
      </motion.svg>

      {/* Fade the edges into the page. */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[var(--bg)] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] to-transparent" />
    </div>
  );
}
