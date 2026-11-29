import { ArrowDown, ArrowUpRight, Download, MapPin } from "lucide-react";
import { HoloCard } from "@/components/cosmos/holo/holo-card";
import { BlackHoleScene, DeepFieldScene, PrismScene } from "@/components/cosmos/scenes";
import { socialLinks } from "@/components/socials";
import {
  capabilities,
  getSkill,
  journey,
  platformLabel,
  profile,
  projects,
  skills,
  type Skill,
  type TimelineEntry,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { ParallaxYears } from "./parallax-years";
import { CopyEmail, Headline, LocalTime, Nav, Reveal, Spotlight } from "./ui";

const platforms = [...new Set(projects.flatMap((p) => p.platforms))];

const stats = [
  { value: "1st", suffix: "×2", label: "Ranked first in my department, BSc and MSc" },
  { value: String(projects.length), label: "Products designed, built and shipped" },
  { value: String(platforms.length), label: platforms.map((p) => platformLabel[p]).join(", ") },
  { value: String(skills.length), label: "Tools I reach for every week" },
];

export function Landing() {
  return (
    <div className="site relative min-h-dvh overflow-x-clip">
      <Nav />
      <main>
        <Hero />
        <ToolMarquee />
        <Stats />
        <Capabilities />
        <Work />
        <Journey />
        <Quote />
        <Contact />
      </main>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pt-32 pb-14 md:pb-20">
      <PrismScene />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--bg)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4">
        <Reveal className="eyebrow mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[var(--cyan)]" />
            {profile.role}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3" aria-hidden="true" />
            {profile.location}
          </span>
          <span>
            <LocalTime /> local
          </span>
        </Reveal>

        <Headline
          text={profile.headline}
          highlight="calm, fast"
          className="max-w-[14ch] text-[clamp(44px,8.4vw,124px)] leading-[0.92] font-medium tracking-[-0.045em] text-balance"
        />

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1fr_auto] md:items-end">
          <Reveal delay={0.5}>
            <p className="max-w-xl text-lg leading-relaxed text-[var(--fg-2)]">{profile.bio}</p>
          </Reveal>
          <Reveal delay={0.65} className="flex flex-wrap gap-3">
            <a href="#work" className="btn-primary">
              See the work <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <a href={profile.cv} download className="btn-ghost">
              <Download className="size-4" aria-hidden="true" /> CV
            </a>
          </Reveal>
        </div>
        <p className="eyebrow mt-14 hidden md:block">Fig. 01 — one beam in, a full spectrum out</p>
      </div>
    </section>
  );
}

function SkillIcon({ skill, className }: { skill: Skill; className?: string }) {
  return (
    // SVG logos: next/image adds nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={skill.icon} alt="" width={20} height={20} className={cn("size-5 shrink-0", skill.mono && "invert", className)} />
  );
}

function ToolMarquee() {
  const row = [...skills, ...skills];
  return (
    <section aria-label="Toolkit" className="marquee relative border-y border-[var(--line)] py-5">
      <ul className="marquee-track flex w-max gap-10">
        {row.map((skill, i) => (
          <li key={i} aria-hidden={i >= skills.length} className="flex items-center gap-3 text-sm whitespace-nowrap text-[var(--fg-2)]">
            <SkillIcon skill={skill} className="opacity-80" />
            {skill.name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Stats() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 py-20 md:grid-cols-4 md:py-28">
      {stats.map((stat, i) => (
        <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col gap-3 border-l border-[var(--line)] py-2 pr-4 pl-5">
          <span className="text-[clamp(40px,5vw,64px)] leading-none font-medium tracking-[-0.04em]">
            {stat.value}
            {stat.suffix && <span className="text-iridescent ml-1 text-[0.5em] align-top">{stat.suffix}</span>}
          </span>
          <span className="max-w-[22ch] text-sm leading-snug text-[var(--fg-3)]">{stat.label}</span>
        </Reveal>
      ))}
    </section>
  );
}

function SectionHead({ index, kicker, title, lede }: { index: string; kicker: string; title: string; lede?: string }) {
  return (
    <div className={cn("mb-12 grid gap-6 md:mb-16 md:items-end", lede && "md:grid-cols-[1fr_1fr]")}>
      <Reveal>
        <p className="eyebrow mb-5">
          <span className="text-[var(--fg)]">{index}</span> / {kicker}
        </p>
        <h2 className="text-[clamp(36px,5.4vw,72px)] leading-[0.98] font-medium tracking-[-0.04em] text-balance">{title}</h2>
      </Reveal>
      {lede && (
        <Reveal delay={0.1}>
          <p className="max-w-md text-lg leading-relaxed text-[var(--fg-2)] md:justify-self-end">{lede}</p>
        </Reveal>
      )}
    </div>
  );
}

// Each discipline takes its colour from the prism's spectrum.
const capabilityAccent: Record<string, string> = {
  apps: "#9a6bff",
  web: "#4dc3ff",
  systems: "#ffd24d",
  design: "#ff5d5d",
};

function Capabilities() {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:py-28">
      <SectionHead
        index="01"
        kicker="Spectrum"
        title="One beam in. Four colours out."
        lede={`A problem arrives as one white beam. ${skills.length} tools across four disciplines split it into parts I can actually build.`}
      />
      <div aria-hidden="true" className="spectrum-bar mb-10 h-px w-full" />
      <div className="grid gap-4 md:grid-cols-6">
        {capabilities.map((cap, i) => (
          <Reveal key={cap.id} delay={(i % 2) * 0.08} className={cn(i === 0 || i === 3 ? "md:col-span-4" : "md:col-span-2")}>
            <Spotlight className="card flex h-full flex-col gap-8 p-6 md:p-8" style={{ "--accent": capabilityAccent[cap.id] } as React.CSSProperties}>
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-10 place-items-center rounded-full border border-[var(--line-strong)] font-mono text-xs text-[var(--fg-2)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="mt-2 size-2 rounded-full" style={{ background: "var(--accent)", boxShadow: "0 0 18px var(--accent)" }} />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-2xl font-medium tracking-[-0.02em]">{cap.title}</h3>
                <p className="leading-relaxed text-[var(--fg-2)]">{cap.description}</p>
              </div>
              <ul className="mt-auto flex flex-wrap gap-2">
                {cap.skills.map((name) => {
                  const skill = getSkill(name);
                  return (
                    <li key={name} className="chip">
                      {skill && <SkillIcon skill={skill} className="size-4" />}
                      {name}
                    </li>
                  );
                })}
              </ul>
              <p className="border-t border-[var(--line)] pt-4 font-mono text-xs text-[var(--fg-3)]">
                <span className="text-[var(--fg-2)]">In use at</span> → {cap.proof.join(" · ")}
              </p>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:py-28">
      <SectionHead
        index="02"
        kicker="Selected work"
        title="Light, pressed into things."
        lede="Every project is a card. Move over one to catch the light, then open it for the full story."
      />
      <ul className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal as="li" key={project.slug} delay={(i % 3) * 0.08} className={cn(i % 3 === 1 && "lg:translate-y-16")}>
            <HoloCard
              href={`/work/${project.slug}`}
              lettering={{
                index: String(i + 1).padStart(2, "0"),
                name: project.name,
                platforms: project.platforms.map((p) => platformLabel[p]).join(" · "),
                summary: project.summary,
                stack: project.stack.join(" · "),
              }}
            />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

const kindLabel: Record<TimelineEntry["kind"], string> = {
  career: "Career",
  education: "Education",
  award: "Award",
};

function Journey() {
  return (
    <section id="journey" className="relative scroll-mt-24">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <DeepFieldScene />
          <div className="absolute inset-0 bg-[var(--bg)]/55 md:bg-transparent md:bg-gradient-to-r md:from-[var(--bg)]/60 md:via-transparent md:to-[var(--bg)]/70" />
        </div>
      </div>
      <ParallaxYears />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[var(--bg)] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[var(--bg)] to-transparent" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-28 md:grid-cols-[5fr_7fr] md:py-40">
        <div className="md:sticky md:top-32 md:self-start">
          <SectionHead index="03" kicker="Journey" title="The long way here." />
          <Reveal delay={0.1}>
            <p className="-mt-4 max-w-sm text-lg leading-relaxed text-[var(--fg-2)]">
              Every year a little further out: two degrees ranked first in both, then teaching, security software, and now leading IT at AUIS. Scroll to fly through it.
            </p>
          </Reveal>
        </div>
        <ol className="relative flex flex-col">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-gradient-to-b from-[var(--line-strong)] via-[var(--line)] to-transparent" />
          {journey.map((entry, i) => (
            <Reveal as="li" key={entry.title + entry.period} delay={i * 0.04} className="relative pb-12 pl-10 last:pb-0">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-[7px] left-0 size-[11px] rounded-full border-2 border-[var(--bg)]",
                  entry.kind === "award" ? "bg-iridescent shadow-[0_0_16px_var(--violet)]" : entry.kind === "career" ? "bg-[var(--fg)]" : "bg-[var(--fg-3)]"
                )}
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[var(--fg-3)]">
                <span>{entry.period}</span>
                <span className={cn("rounded-full border px-2 py-0.5", entry.kind === "award" ? "border-[var(--violet)]/50 text-[var(--fg)]" : "border-[var(--line-strong)]")}>
                  {kindLabel[entry.kind]}
                </span>
              </div>
              <h3 className={cn("mt-3 text-xl font-medium tracking-[-0.02em] md:text-2xl", entry.kind === "award" && "text-iridescent w-fit")}>{entry.title}</h3>
              <p className="mt-1 text-[var(--fg-2)]">{entry.place}</p>
              <p className="mt-3 max-w-lg leading-relaxed text-[var(--fg-3)]">{entry.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Quote() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 md:py-36">
      <Reveal>
        <blockquote className="mx-auto max-w-4xl text-center text-[clamp(30px,4.6vw,60px)] leading-[1.08] font-medium tracking-[-0.035em] text-balance">
          <span className="text-[var(--fg-3)]">&ldquo;</span>
          Don&rsquo;t limit your challenges, <span className="text-iridescent">challenge your limits.</span>
          <span className="text-[var(--fg-3)]">&rdquo;</span>
        </blockquote>
      </Reveal>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="relative min-h-[100svh] scroll-mt-24 overflow-hidden">
      <BlackHoleScene />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[var(--bg)] to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--bg)]/25 md:bg-transparent md:bg-gradient-to-r md:from-[var(--bg)]/80 md:via-[var(--bg)]/20 md:to-transparent" />
      <div className="relative mx-auto flex max-w-6xl flex-col px-4 pt-28 pb-10 md:pt-40">
        <Reveal>
          <p className="eyebrow mb-6">
            <span className="text-[var(--fg)]">04</span> / Contact
          </p>
          <h2 className="max-w-[16ch] text-[clamp(44px,7.6vw,112px)] leading-[0.94] font-medium tracking-[-0.045em] text-balance">
            Have a problem worth solving?
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--fg-2)]">Everything good gets pulled in eventually. Send it my way.</p>
        </Reveal>
        <Reveal delay={0.15} className="mt-12 flex flex-col gap-6">
          <a
            href={`mailto:${profile.email}`}
            className="group inline-flex w-fit items-center gap-3 text-[clamp(20px,3vw,36px)] font-medium tracking-[-0.02em] break-all"
          >
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
              {profile.email}
            </span>
            <ArrowUpRight className="size-[0.9em] shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
          </a>
          <div className="flex flex-wrap gap-3">
            <CopyEmail className="btn-ghost" />
            <a href={profile.cv} download className="btn-ghost">
              <Download className="size-4" aria-hidden="true" /> Download CV
            </a>
          </div>
        </Reveal>

        <div className="mt-28 flex flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-2">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="chip transition-colors hover:border-white/30 hover:text-[var(--fg)]">
                  <Icon className="size-3.5" aria-hidden="true" /> {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="font-mono text-xs text-[var(--fg-3)]">
            {profile.name} · {profile.location} · <LocalTime /> · Prism, cards, deep field and black hole rendered live with WebGPU
          </p>
        </div>
      </div>
    </section>
  );
}
