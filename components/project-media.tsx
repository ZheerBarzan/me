import { getImageProps } from "next/image";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Serve responsive stills while keeping animated GIFs at their original URLs. */
export function ProjectMedia({
  project,
  className,
  eager = false,
}: {
  project: Project;
  className?: string;
  eager?: boolean;
}) {
  const alt = `${project.name} preview`;
  const still = project.media
    ? null
    : getImageProps({
        src: project.image,
        alt,
        fill: true,
        // The project page caps the column at 72rem, with 1rem padding
        // and a 1px frame on either side.
        sizes: "calc(min(100vw, 72rem) - 2rem - 2px)",
      }).props;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundColor: project.tint }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        sizes={still?.sizes}
        srcSet={still?.srcSet}
        src={still?.src ?? project.media}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 size-full object-contain"
      />
    </div>
  );
}
