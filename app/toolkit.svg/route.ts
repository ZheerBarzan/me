import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { skillIconId, skills } from "@/lib/content";

// Prerender one sprite from the same local SVGs used to define the toolkit.
// Keep each root's viewBox and fill, including the gradients inside the icon.
async function toolkitSprite() {
  "use cache";
  cacheLife("max");

  const symbols = await Promise.all(
    skills.map(async (skill) => {
      const id = skillIconId(skill);
      const svg = await readFile(join(process.cwd(), "public/icons", `${id}.svg`), "utf8");
      return svg.replace("<svg ", `<symbol id="${id}" `).replace("</svg>", "</symbol>");
    }),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`;
}

export async function GET() {
  return new Response(await toolkitSprite(), {
    headers: { "Content-Type": "image/svg+xml" },
  });
}
