export type Category = "Full-stack" | "Web" | "Mobile" | "AI" | "3D" | "Systems";

export interface Project {
  slug: string;
  title: string;
  summary: string;
  role?: string;
  highlights: string[];
  stack: string[];
  categories: Category[];
  year: number;
  live?: string;
  repo?: string;
  featured?: boolean;
  /** Two-stop gradient for the generated cover art. No image downloads keeps LCP low. */
  cover: [string, string];
  glyph: string;
}

const gh = (r: string) => `https://github.com/RobertsOpemipo/${r}`;

export const projects: Project[] = [
  {
    slug: "taskdeck",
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
    cover: ["#1E3A8A", "#0EA5E9"],
    glyph: "TD",
  },
  {
    slug: "apex-retail",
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
    cover: ["#065F46", "#84CC16"],
    glyph: "AR",
  },
  {
    slug: "cc-sound",
    title: "Celebration Church Sound Team",
    summary:
      "Setup, teardown and patch lookup for our church sound system, with interactive 3D stage boxes and amp racks the volunteers can rotate.",
    highlights: ["Patch list confirmed by the sound team", "Interactive 3D hardware", "Built for Sunday-morning use on phones"],
    stack: ["Next.js", "React Three Fiber", "Three.js", "Motion"],
    categories: ["3D", "Web"],
    year: 2026,
    live: "https://cc-sound-setup.vercel.app",
    repo: gh("cc-sound-setup"),
    featured: true,
    cover: ["#7C2D12", "#F59E0B"],
    glyph: "CC",
  },
  {
    slug: "levelfolio",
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
    cover: ["#44403C", "#D6D3D1"],
    glyph: "LF",
  },
  {
    slug: "vaultside",
    title: "Vaultside",
    summary:
      "Multi-tenant LMS for financial services with enterprise SSO, a SCORM runtime and an AI assist panel that answers with citations.",
    highlights: ["Per-tenant feature flags", "Audit logging", "pnpm monorepo, Docker"],
    stack: ["Go", "Next.js", "PostgreSQL", "Docker"],
    categories: ["Full-stack", "AI"],
    year: 2026,
    repo: gh("vaultside"),
    featured: true,
    cover: ["#0F172A", "#6366F1"],
    glyph: "VS",
  },
  {
    slug: "iye",
    title: "Iye: Lagos Price Intel",
    summary:
      "Offline-first receipt tracker for Lagos supermarkets. Scans paper receipts, extracts line items with a vision model and normalises local brand names.",
    highlights: ["Camera receipt OCR pipeline", "Fuzzy Lagos brand normaliser", "Works without a connection"],
    stack: ["React Native", "Node.js", "Gemini", "SQLite"],
    categories: ["Mobile", "AI"],
    year: 2026,
    repo: gh("lagos-price-intel"),
    featured: true,
    cover: ["#166534", "#FACC15"],
    glyph: "IY",
  },
  {
    slug: "kcal-coach",
    title: "Kcal Coach",
    summary: "Calorie tracking for Nigeria and West Africa: local-first, free on-device plate scanning, and no shaming UX.",
    highlights: ["Local-first SQLite", "On-device AI", "Strict TypeScript + tests"],
    stack: ["Expo", "TypeScript", "expo-sqlite"],
    categories: ["Mobile", "AI"],
    year: 2026,
    repo: gh("kcal-coach"),
    cover: ["#365314", "#A3E635"],
    glyph: "KC",
  },
  {
    slug: "aethelgard",
    title: "Aethelgard",
    summary:
      "Minimal architectural real-estate site with inertial scrolling, a frosted morphing navbar and clip-path curtain transitions.",
    highlights: ["Lenis smooth scroll", "Coordinated layout animations", "Tailwind v4"],
    stack: ["Next.js 16", "Motion", "Lenis", "Tailwind"],
    categories: ["Web"],
    year: 2026,
    live: "https://real-estate-minimal.vercel.app",
    repo: gh("real-estate-minimal"),
    cover: ["#78716C", "#E7E5E4"],
    glyph: "AE",
  },
  {
    slug: "life-energy",
    title: "Life Energy",
    summary: "Immersive marketing site that pairs Three.js visuals with scroll-driven motion.",
    highlights: ["Three.js hero", "Motion choreography"],
    stack: ["Next.js", "Three.js", "Motion"],
    categories: ["Web", "3D"],
    year: 2026,
    live: "https://life-energy-rho.vercel.app",
    repo: gh("life-energy"),
    cover: ["#0C4A6E", "#22D3EE"],
    glyph: "LE",
  },
  {
    slug: "pantry",
    title: "Pantry Macro Planner",
    summary: "Mobile app and Go REST API that track pantry inventory, calculate macro targets and plan meals.",
    highlights: ["Monorepo with apps/api", "Go + GORM"],
    stack: ["Go", "React Native", "PostgreSQL"],
    categories: ["Mobile", "Full-stack"],
    year: 2026,
    repo: gh("pantry-macro-planner"),
    cover: ["#9A3412", "#FDBA74"],
    glyph: "PM",
  },
  {
    slug: "ideator",
    title: "Innovation Dossier Hub",
    summary: "Weekly AI ideation pipeline with a Streamlit dashboard that charts reports and exports clean PDFs.",
    highlights: ["Plotly dashboards", "ReportLab PDF export"],
    stack: ["Python", "Streamlit", "Plotly"],
    categories: ["AI"],
    year: 2026,
    repo: gh("weekly-ai-ideator"),
    cover: ["#581C87", "#E879F9"],
    glyph: "ID",
  },
  {
    slug: "fin-dash",
    title: "Financial Dashboard",
    summary: "Revenue, expense and profit tracking with interactive charts behind authentication.",
    highlights: ["NextAuth", "Chart.js"],
    stack: ["Next.js", "NextAuth", "Chart.js"],
    categories: ["Web"],
    year: 2025,
    live: "https://opemiporoberts-financial-dashboard.vercel.app",
    repo: gh("opemiporoberts-financial-dashboard"),
    cover: ["#1E293B", "#38BDF8"],
    glyph: "FD",
  },
  {
    slug: "angular-sites",
    title: "Angular brand sites",
    summary: "A run of client marketing sites (Barnly, Coral, Toria, Foodeli, AquaGlow, Sunhive) built in Angular 17 to 20.",
    highlights: ["Angular 17 to 20", "Chart.js dashboards (Sunhive)"],
    stack: ["Angular", "TypeScript", "SCSS"],
    categories: ["Web"],
    year: 2025,
    live: "https://barnly-iota.vercel.app",
    repo: gh("Barnly"),
    cover: ["#9F1239", "#FB7185"],
    glyph: "NG",
  },
  {
    slug: "alx-c",
    title: "Low-level C (ALX)",
    summary: "A Unix shell, a printf implementation, a Monty bytecode interpreter, sorting algorithms and binary trees, all in C.",
    highlights: ["simple_shell", "printf", "monty", "binary_trees"],
    stack: ["C", "Bash", "Linux"],
    categories: ["Systems"],
    year: 2023,
    repo: gh("simple_shell"),
    cover: ["#111827", "#4B5563"],
    glyph: "C",
  },
];

export const categories: ("All" | Category)[] = ["All", "Full-stack", "Web", "Mobile", "AI", "3D", "Systems"];
