// Everything the site says about Zheer lives here, typed, so every design
// reads the same facts. Edit this file to update the site.

export type Platform = "web" | "ios" | "android" | "windows" | "mac";

export interface Project {
  slug: string;
  name: string;
  /** One line, shown in lists. */
  summary: string;
  /** A short paragraph for the case study page. */
  description: string;
  stack: string[];
  platforms: Platform[];
  /** Still snapshot in /public, shown on the project card. */
  image: string;
  /**
   * "cover" for full-bleed screenshots of a live site; "contain" for device
   * mockups, which sit on the tint.
   */
  imageFit: "cover" | "contain";
  /** Animated preview in /public, shown on the case study page if present. */
  media?: string;
  /** Background the preview was captured on, used behind it while it loads. */
  tint: string;
  year?: string;
  links: {
    live?: string;
    github?: string;
    appStore?: string;
    playStore?: string;
    microsoftStore?: string;
  };
}

export interface TimelineEntry {
  kind: "education" | "career" | "award";
  title: string;
  place: string;
  placeShort: string;
  period: string;
  /** Year the entry ends (or "now"), used to order the journey. */
  sortYear: number;
  description: string;
}

export interface Skill {
  name: string;
  icon: string;
  /** Monochrome glyphs need inverting on dark backgrounds. */
  mono?: boolean;
}

export const profile = {
  name: "Zheer Barzan",
  firstName: "Zheer",
  role: "Software Engineer & IT Support Supervisor",
  location: "Sulaymaniyah, Kurdistan",
  timeZone: "Asia/Baghdad",
  headline: "I turn complex problems into calm, fast software.",
  bio: "Software engineer and IT support supervisor, graduated first in my department in both my BSc in Computer Engineering and MSc in Software Engineering. I build mobile apps in Swift, Flutter and Expo, web products in Next.js and Nuxt, and run enterprise IT systems and a technical team in higher education.",
  email: "zheerbarzan85@outlook.com",
  cv: "/images/personal/zheer_barzan_CV.pdf",
  portrait: "/images/personal/IMG_1495.JPG",
  avatar: "/images/personal/IMG_0098.JPG",
  quote: "Don't limit your challenges, challenge your limits.",
  socials: {
    github: "https://github.com/ZheerBarzan",
    linkedin: "https://www.linkedin.com/in/zheer-barzan-80aba5207/",
    instagram: "https://www.instagram.com/zheer_barzan/",
    whatsapp: "https://wa.me/9647700355333",
  },
} as const;

export const education: TimelineEntry[] = [
  {
    kind: "education",
    title: "MBA Business Administration",
    place: "American University of Iraq, Sulaimani",
    placeShort: "AUIS",
    period: "2026 – Now",
    sortYear: 2026,
    description:
      "Adding the business side to the engineering: strategy, management and leading teams.",
  },
  {
    kind: "education",
    title: "Diploma in Pedagogy",
    place: "Qaiwan International University",
    placeShort: "QIU",
    period: "May – Nov 2026",
    sortYear: 2026,
    description: "Teaching and training methods, building on years of teaching ICT.",
  },
  {
    kind: "education",
    title: "MSc Software Engineering",
    place: "University of Kurdistan Hewlêr",
    placeShort: "UKH",
    period: "2023 – 2025",
    sortYear: 2025,
    description:
      "Advanced software architecture and distributed systems.",
  },
  {
    kind: "education",
    title: "BSc Computer Engineering",
    place: "Komar University of Science and Technology",
    placeShort: "KUST",
    period: "2018 – 2022",
    sortYear: 2022,
    description: "Graduated with honors in Computer Engineering.",
  },
];

export const achievements: TimelineEntry[] = [
  {
    kind: "award",
    title: "Ranked 1st in Software Engineering",
    place: "University of Kurdistan Hewlêr",
    placeShort: "UKH",
    period: "2025",
    sortYear: 2025,
    description:
      "Graduated as the top-ranking student of the MSc Software Engineering cohort.",
  },
  {
    kind: "award",
    title: "Ranked 1st in Computer Engineering",
    place: "Komar University of Science and Technology",
    placeShort: "KUST",
    period: "2022",
    sortYear: 2022,
    description:
      "Graduated as the top-ranking student of the Computer Engineering department.",
  },
];

export const career: TimelineEntry[] = [
  {
    kind: "career",
    title: "IT Support Supervisor",
    place: "American University of Iraq, Sulaimani",
    placeShort: "AUIS",
    period: "May 2025 – Now",
    sortYear: 2026,
    description:
      "Leading the IT support team, managing enterprise IT and AV systems across campus, and supporting students and faculty.",
  },
  {
    kind: "career",
    title: "IT Support & Software Engineer",
    place: "KingForce Security Company",
    placeShort: "KingForce",
    period: "2024 – 2025",
    sortYear: 2025,
    description:
      "Built secure internal systems and managed the software infrastructure behind security operations.",
  },
  {
    kind: "career",
    title: "ICT Teacher, KS3",
    place: "British International School",
    placeShort: "BIS",
    period: "2022 – 2023",
    sortYear: 2023,
    description:
      "Taught Key Stage 3 students computing fundamentals and programming concepts.",
  },
];

/** Education, career and awards in one list, newest first. */
export const journey: TimelineEntry[] = [...career, ...education, ...achievements].sort(
  (a, b) => b.sortYear - a.sortYear || order(a) - order(b)
);

function order(entry: TimelineEntry) {
  return { career: 0, award: 1, education: 2 }[entry.kind];
}

export const projects: Project[] = [
  {
    slug: "nightfm",
    name: "nightFM",
    summary: "A music player that lights up a building, one window at a time.",
    description:
      "Drop a track and watch an apartment block come alive: every window is a little room, and the lights flicker on and off with the music. A small, quiet visualiser for late-night listening.",
    stack: ["Next.js", "TypeScript", "Web Audio API"],
    platforms: ["web"],
    image: "/images/Projects/shots/nightfm.jpg",
    imageFit: "cover",
    tint: "#000000",
    links: {
      live: "https://nightfm.zheerbarzan.dev/",
    },
  },
  {
    slug: "qr-codism",
    name: "QR-Codism",
    summary: "A QR code generator and scanner with a neumorphic interface.",
    description:
      "Generate QR codes for links and Wi-Fi networks, export them as images, and scan codes straight from the camera, all wrapped in a soft neumorphic interface that works on any screen.",
    stack: ["Nuxt", "Vue", "Tailwind CSS"],
    platforms: ["web"],
    image: "/images/Projects/shots/qr-codism.jpg",
    imageFit: "contain",
    media: "/images/Projects/qrcodism.gif",
    tint: "#2093f1",
    links: {
      live: "https://qr-codism.zheerbarzan.dev/",
      github: "https://github.com/ZheerBarzan/QRcodism",
    },
  },
  {
    slug: "project-medusa",
    name: "Project Medusa",
    summary: "A photogrammetry and LiDAR 3D object scanner for iPhone.",
    description:
      "Capture real objects as 3D models with photogrammetry and the iPhone's LiDAR sensor, then browse and preview the scans with RealityKit.",
    stack: ["Swift", "SwiftUI", "Core Data", "RealityKit"],
    platforms: ["ios"],
    image: "/images/Projects/shots/project-medusa.jpg",
    imageFit: "contain",
    media: "/images/Projects/project_Medusa.gif",
    tint: "#f24235",
    // TODO(zheer): real App Store link (the old one was a placeholder).
    links: {},
  },
  {
    slug: "auis-flowchart",
    name: "AUIS Flowchart",
    summary: "An interactive degree flowchart for AUIS students.",
    description:
      "Plan a degree semester by semester: every course laid out on one board, so it's clear what's done and what's left.",
    stack: ["Nuxt", "Tailwind CSS"],
    platforms: ["web"],
    image: "/images/Projects/shots/auis-flowchart.jpg",
    imageFit: "contain",
    media: "/images/Projects/AUIS_Flowchart.gif",
    tint: "#2595f1",
    links: {
      live: "https://auis-flowchart.zheerbarzan.dev/",
    },
  },
  {
    slug: "habitology",
    name: "Habitology",
    summary: "A habit tracker with a GitHub-style contribution heatmap.",
    description:
      "Track daily habits and watch streaks fill a GitHub-style heatmap. Everything is stored on device, so it's fast and private.",
    stack: ["Flutter", "Dart", "Local storage"],
    platforms: ["ios", "android"],
    image: "/images/Projects/shots/habitology.jpg",
    imageFit: "contain",
    media: "/images/Projects/habitology.gif",
    tint: "#ffe05a",
    // TODO(zheer): real App Store / Play Store links (the old ones were placeholders).
    links: {},
  },
  {
    slug: "flagology",
    name: "Flagology",
    summary: "A flag guessing game to test your geography.",
    description:
      "How many of the world's flags do you know? A quick, replayable quiz game built once in Flutter and shipped to web and mobile.",
    stack: ["Flutter", "Dart"],
    platforms: ["web", "ios", "android"],
    image: "/images/Projects/shots/flagology.jpg",
    imageFit: "cover",
    media: "/images/Projects/flagology.gif",
    tint: "#81da5b",
    // TODO(zheer): real App Store / Play Store links (the old ones were placeholders).
    links: {
      live: "https://flagology.zheerbarzan.dev/",
    },
  },
];

export const skills: Skill[] = [
  { name: "Flutter", icon: "/icons/flutter.svg" },
  { name: "Dart", icon: "/icons/dart.svg" },
  { name: "Swift", icon: "/icons/swift.svg" },
  { name: "Expo", icon: "/icons/expo.svg", mono: true },
  { name: "Xcode", icon: "/icons/xcode.svg" },
  { name: "Android Studio", icon: "/icons/androidstudio.svg" },
  { name: "Firebase", icon: "/icons/firebase.svg" },
  { name: "Appwrite", icon: "/icons/appwrite.svg" },
  { name: "Next.js", icon: "/icons/nextjs.svg", mono: true },
  { name: "Nuxt", icon: "/icons/nuxtjs.svg" },
  { name: "Vue", icon: "/icons/vuejs.svg" },
  { name: "Tailwind CSS", icon: "/icons/tailwindcss.svg" },
  { name: "TypeScript", icon: "/icons/typescript.svg" },
  { name: "JavaScript", icon: "/icons/javascript.svg" },
  { name: "Python", icon: "/icons/python.svg" },
  { name: "Django", icon: "/icons/django.svg", mono: true },
  { name: "C++", icon: "/icons/cplusplus.svg" },
  { name: "Docker", icon: "/icons/docker.svg" },
  { name: "Git", icon: "/icons/git.svg" },
  { name: "Postman", icon: "/icons/postman.svg" },
  { name: "Claude Code", icon: "/icons/claude.svg" },
  { name: "Figma", icon: "/icons/figma.svg" },
  { name: "Photoshop", icon: "/icons/photoshop.svg" },
  { name: "DaVinci Resolve", icon: "/icons/davinciresolve.svg", mono: true },
  { name: "Blender", icon: "/icons/blender.svg" },
  { name: "Unreal Engine", icon: "/icons/unrealengine.svg", mono: true },
];

export const platformLabel: Record<Platform, string> = {
  web: "Web",
  ios: "iOS",
  android: "Android",
  windows: "Windows",
  mac: "macOS",
};

/** The external links a project actually has, in display order. */
export function projectLinks(project: Project) {
  const { live, github, appStore, playStore, microsoftStore } = project.links;
  return [
    live && { label: "Visit site", href: live },
    appStore && { label: "App Store", href: appStore },
    playStore && { label: "Google Play", href: playStore },
    microsoftStore && { label: "Microsoft Store", href: microsoftStore },
    github && { label: "Source on GitHub", href: github },
  ].filter(Boolean) as { label: string; href: string }[];
}

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export interface Capability {
  id: string;
  title: string;
  description: string;
  /** Names from `skills`; together the capabilities cover every skill. */
  skills: string[];
  /** Where it shows up: project slugs or places from the journey. */
  proof: string[];
}

export const capabilities: Capability[] = [
  {
    id: "apps",
    title: "Cross-platform apps",
    description:
      "One codebase that still feels native. Flutter and Expo for iOS, Android and the web; Swift and SwiftUI when the hardware matters, down to LiDAR and RealityKit.",
    skills: ["Flutter", "Dart", "Swift", "Expo", "Xcode", "Android Studio", "Firebase", "Appwrite"],
    proof: ["Habitology", "Flagology", "Project Medusa"],
  },
  {
    id: "web",
    title: "Web products",
    description:
      "Fast, focused products in Next.js and Nuxt, written in TypeScript and styled with Tailwind. Python and Django when there's a backend to build.",
    skills: ["Next.js", "Nuxt", "Vue", "TypeScript", "JavaScript", "Tailwind CSS", "Python", "Django"],
    proof: ["nightFM", "QR-Codism", "AUIS Flowchart"],
  },
  {
    id: "systems",
    title: "Systems & infrastructure",
    description:
      "Enterprise IT and AV systems, Azure cloud, containers, APIs and version control, plus the AI tooling that speeds it all up.",
    skills: ["Docker", "Git", "Postman", "Claude Code", "C++"],
    proof: ["AUIS", "KingForce"],
  },
  {
    id: "design",
    title: "Design & 3D",
    description:
      "I design what I build: interfaces in Figma, assets in Photoshop, video in DaVinci Resolve, worlds and models in Blender and Unreal Engine.",
    skills: ["Figma", "Photoshop", "DaVinci Resolve", "Blender", "Unreal Engine"],
    proof: ["Every project here"],
  },
];

/** Match the symbol in /toolkit.svg to its source filename. */
export function skillIconId(skill: Skill) {
  const match = /^\/icons\/([\w-]+)\.svg$/.exec(skill.icon);
  if (!match) throw new Error(`Invalid toolkit icon: ${skill.icon}`);
  return match[1];
}

/** Look up a skill (icon and all) by name. */
export function getSkill(name: string) {
  return skills.find((skill) => skill.name === name);
}
