"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { profile } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useHydratedReducedMotion } from "./use-reduced-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/** Rises and sharpens into place the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "h2" | "p";
}) {
  const reduce = useHydratedReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      data-reveal=""
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(8px)" }}
      animate={reduce ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
      whileInView={reduce ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.9, delay, ease }}
    >
      {children}
    </Tag>
  );
}

type TerminalLine = { command?: string; output?: string; highlight?: string };

/** Per-step timings for the typed hero, in ms. */
const TYPE_START = 500;
const TYPE_CHAR = 60;
const TYPE_PAUSE = 380;

/**
 * The hero's headline as a shell session: commands type out character by
 * character, their output lands whole. Untyped text is laid out but invisible,
 * so nothing reflows while it types.
 */
export function TerminalHeadline({ lines, label, className }: { lines: TerminalLine[]; label: string; className?: string }) {
  const reduce = useHydratedReducedMotion();
  const [shown, setShown] = useState<number[]>(() => lines.map(() => 0));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const full = lines.map((l) => (l.command ?? l.output ?? "").length);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const counts = lines.map(() => 0);
    let at = TYPE_START;
    const commit = () => {
      const snapshot = [...counts];
      timers.push(setTimeout(() => setShown(snapshot), at));
    };
    lines.forEach((line, i) => {
      if (line.command) {
        for (let c = 1; c <= full[i]; c++) {
          counts[i] = c;
          at += TYPE_CHAR;
          commit();
        }
      } else {
        counts[i] = full[i];
        commit();
      }
      at += TYPE_PAUSE;
    });
    timers.push(setTimeout(() => setDone(true), at));
    return () => timers.forEach(clearTimeout);
  }, [lines, reduce]);

  // With reduced motion the whole session is shown at once.
  const visible = reduce ? lines.map((l) => (l.command ?? l.output ?? "").length) : shown;
  // The caret sits on the line being typed, and on the last line once finished.
  let active = 0;
  visible.forEach((n, i) => n > 0 && (active = i));
  if (reduce || done) active = lines.length - 1;

  return (
    <h1 className={cn("font-[family-name:var(--font-terminal)]", className)}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="block">
        {lines.map((line, i) => {
          const text = line.command ?? line.output ?? "";
          const cut = line.highlight ? text.indexOf(line.highlight) : -1;
          const typed = text.slice(0, visible[i]);
          return (
            <span key={i} className="block whitespace-pre">
              {line.command !== undefined && <span className="font-normal text-[var(--fg-3)]">$ </span>}
              {cut < 0 ? typed : (
                <>
                  {typed.slice(0, cut)}
                  <span className="text-iridescent">{typed.slice(cut)}</span>
                </>
              )}
              {i === active && <span className={cn("terminal-caret", !reduce && "motion-reduce:hidden!")} />}
              {/* With reduced motion, show the server text before hydration. */}
              <span className="invisible motion-reduce:visible">
                {cut >= 0 && !typed ? (
                  <>
                    {text.slice(0, cut)}
                    <span className="text-iridescent">{text.slice(cut)}</span>
                  </>
                ) : text.slice(visible[i])}
              </span>
            </span>
          );
        })}
      </span>
    </h1>
  );
}

/** Live local time in Zheer's time zone. */
export function LocalTime({ className }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: profile.timeZone,
    });
    const tick = () => setNow(format.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={cn("tabular-nums", className)} suppressHydrationWarning>
      {now ?? "--:--"}
    </span>
  );
}

/** Copies the email address, with a short confirmation. */
export function CopyEmail({ className, children }: { className?: string; children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        navigator.clipboard?.writeText(profile.email).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        });
      }}
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : (children ?? "Copy email")}</span>
    </button>
  );
}

/** A card whose border and surface catch a light that follows the pointer. */
export function Spotlight({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={cn("spotlight", className)}
      style={style}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        el.style.setProperty("--my", `${event.clientY - rect.top}px`);
      }}
    >
      {children}
    </div>
  );
}

const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#journey", label: "Journey" },
  { href: "#contact", label: "Contact" },
];

/** Floating glass navigation that firms up once you scroll. */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav
        className={cn(
          "flex w-full max-w-6xl items-center gap-2 rounded-full border py-1.5 pr-1.5 pl-4 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled ? "border-white/10 bg-[#0b0d11]/70 backdrop-blur-xl" : "border-transparent bg-transparent"
        )}
      >
        <Link href="/" className="flex items-center gap-2.5 font-medium tracking-tight">
          <span className="grid size-7 place-items-center rounded-full bg-white text-[11px] font-semibold text-black">ZB</span>
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>
        <ul className="mx-auto hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="rounded-full px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${profile.email}`}
          className="ml-auto inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-transform hover:scale-[1.03] active:scale-[0.98] md:ml-0"
        >
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60" />
            <span className="relative size-2 rounded-full bg-emerald-500" />
          </span>
          Let&rsquo;s talk
        </a>
      </nav>
    </header>
  );
}
