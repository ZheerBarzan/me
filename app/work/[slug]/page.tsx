import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ProjectMedia } from "@/components/project-media";
import { LightField } from "@/components/light/light-field";
import { getProject, platformLabel, projectLinks, projects } from "@/lib/content";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.name, description: project.summary };
}

// Reading `params` suspends; the boundary keeps navigation instant (every
// slug is still prerendered via generateStaticParams).
export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <Suspense>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const links = projectLinks(project);
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="site relative min-h-dvh overflow-x-clip">
      <div className="absolute inset-x-0 top-0 h-[70vh]">
        <LightField focus={[0.3, -0.3]} fade={1} gain={0.7} />
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col gap-14 px-4 py-8 md:py-12">
        <Link href="/#work" className="btn-ghost w-fit">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All work
        </Link>

        <header className="flex flex-col gap-6 pt-10 md:pt-20">
          <p className="eyebrow">
            <span className="text-[var(--fg)]">{String(index + 1).padStart(2, "0")}</span> / {project.platforms.map((p) => platformLabel[p]).join(" · ")}
          </p>
          <h1 className="text-[clamp(48px,10vw,140px)] leading-[0.9] font-medium tracking-[-0.05em]">{project.name}</h1>
          <p className="max-w-2xl text-xl leading-relaxed text-[var(--fg-2)]">{project.summary}</p>
        </header>

        <div className="overflow-hidden rounded-[28px] border border-[var(--line)] shadow-[0_40px_120px_-40px_rgb(107_92_255/0.35)]">
          <ProjectMedia project={project} eager className="aspect-square w-full md:aspect-[16/9]" />
        </div>

        <section className="grid gap-12 md:grid-cols-[2fr_1fr]">
          <p className="text-[clamp(20px,2.2vw,28px)] leading-[1.45] tracking-[-0.01em] text-[var(--fg)]">{project.description}</p>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h2 className="eyebrow">Built with</h2>
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
            {links.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="eyebrow">Links</h2>
                <div className="flex flex-wrap gap-2">
                  {links.map((link, i) => (
                    <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? "btn-primary" : "btn-ghost"}>
                      {link.label} <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <Link href={`/work/${next.slug}`} className="group mt-10 flex items-end justify-between gap-4 border-t border-[var(--line)] pt-10">
          <span className="flex flex-col gap-3">
            <span className="eyebrow">Next project</span>
            <span className="text-[clamp(32px,6vw,72px)] leading-none font-medium tracking-[-0.04em] transition-colors group-hover:text-[var(--fg-2)]">{next.name}</span>
          </span>
          <ArrowUpRight className="size-10 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
