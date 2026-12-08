export type Category = "Full-stack" | "Web" | "Mobile" | "AI" | "3D" | "Systems";

export interface Project {
  slug: string;
  title: string;
  /** The skill this project is here to show. */
  focus: string;
  summary: string;
  role?: string;
  highlights: string[];
  stack: string[];
  categories: Category[];
  year: number;
  live?: string;
  repo?: string;
  featured?: boolean;
}

const gh = (r: string) => `https://github.com/RobertsOpemipo/${r}`;

export const projects: Project[] = [
  {
    slug: "taskdeck",
    focus: "Workflows and permissions",
    title: "TaskDeck",
    summary:
      "Newsroom assignment and clearance platform. Editors assign stories, reporters file proof, desk leads sign off or send back for a rewrite.",
    highlights: ["Role-based access enforced on the server", "One-click demo logins", "CI on every push"],
    stack: ["Next.js", "Supabase", "Framer Motion", "Tailwind"],
    categories: ["Full-stack", "Web"],
    year: 2026,
    live: "https://news-central-task-website.vercel.app",
    repo: gh("News-Central-Task-Website"),
    featured: true,
  },
  {
    slug: "apex-retail",
    focus: "Business data and reporting",
    title: "Apex Retail",
    summary:
      "Point of sale and profit tracker for small retailers: register, inventory with restock alerts, a customer debt ledger, daily Z-report and true P&L.",
    highlights: ["Profit after cost of goods, not only revenue", "Debt ledger for credit customers", "Recharts analytics"],
    stack: ["Next.js", "Prisma", "Recharts", "Tailwind"],
    categories: ["Full-stack", "Web"],
    year: 2026,
    live: "https://sme-tracker-beige.vercel.app",
    repo: gh("sme-tracker"),
    featured: true,
  },
  {
    slug: "levelfolio",
    focus: "Go back end, multi-role product",
    title: "Levelfolio",
    summary:
      "Gamified corporate learning platform built around an archive metaphor: modules are Files, lessons are 2-minute Index Cards, completion issues tamper-evident certificates.",
    highlights: ["Postgres row-level security", "Go services", "Design system: Quiet Paper, Loud Moments"],
    stack: ["Next.js 16", "React 19", "Go", "PostgreSQL"],
    categories: ["Full-stack"],
    year: 2026,
    live: "https://levelfolio.vercel.app",
    repo: gh("levelfolio"),
    featured: true,
  },
  {
    slug: "cc-sound",
    focus: "3D on the phone",
    title: "Stage Sound Setup",
    summary:
      "Setup, teardown and patch lookup for a live sound team, with interactive 3D stage boxes and amp racks volunteers can rotate on their phones.",
    highlights: ["Patch list confirmed by the sound team", "Interactive 3D hardware", "Built for Sunday-morning use on phones"],
    stack: ["Next.js", "React Three Fiber", "Three.js", "Motion"],
    categories: ["3D", "Web"],
    year: 2026,
    live: "https://cc-sound-setup.vercel.app",
    repo: gh("cc-sound-setup"),
    featured: true,
  },
  {
    slug: "aethelgard",
    focus: "Motion and interaction design",
    title: "Aethelgard",
    summary:
      "Minimal architectural real-estate site with inertial scrolling, a frosted morphing navbar and clip-path curtain transitions.",
    highlights: ["Lenis smooth scroll", "Coordinated layout animations", "Tailwind v4"],
    stack: ["Next.js 16", "Motion", "Lenis", "Tailwind"],
    categories: ["Web"],
    year: 2026,
    live: "https://real-estate-minimal.vercel.app",
    repo: gh("real-estate-minimal"),
  },
  {
    slug: "angular-sites",
    focus: "Angular client work",
    title: "Angular brand sites",
    summary: "A run of client marketing sites (Barnly, Coral, Toria, Foodeli, AquaGlow, Sunhive) built in Angular 17 to 20.",
    highlights: ["Angular 17 to 20", "Chart.js dashboards (Sunhive)"],
    stack: ["Angular", "TypeScript", "SCSS"],
    categories: ["Web"],
    year: 2025,
    live: "https://barnly-iota.vercel.app",
    repo: gh("Barnly"),
  },
];
