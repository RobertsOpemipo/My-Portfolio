export type Category = "Full-stack" | "Web" | "Mobile" | "AI" | "3D" | "Systems";

/** How the work section is split, so only a few rows show at a time. */
export const groups = [
  { id: "products", label: "Products", blurb: "Full-stack apps with real roles, data and reporting." },
  { id: "backend", label: "Back end", blurb: "Services where correctness matters more than pixels." },
  { id: "mobile", label: "Mobile & AI", blurb: "Offline-first phone apps with on-device and vision AI." },
  { id: "3d", label: "3D & creative", blurb: "Interactive 3D, shaders and sound in the browser." },
  { id: "web", label: "Client sites", blurb: "Sites built for businesses, in WordPress and Angular." },
] as const;
export type Group = (typeof groups)[number]["id"];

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
  group: Group;
  year: number;
  live?: string;
  /** Screenshot in /public/work, shown on hover (desktop) or inline (touch). */
  image?: string;
  repo?: string;
  featured?: boolean;
}

const gh = (r: string) => `https://github.com/RobertsOpemipo/${r}`;

export const projects: Project[] = [
  {
    slug: "taskdeck",
    image: "/work/taskdeck.webp",
    focus: "Workflows and permissions",
    title: "TaskDeck",
    summary:
      "Newsroom assignment and clearance platform. Editors assign stories, reporters file proof, desk leads sign off or send back for a rewrite.",
    highlights: ["Role-based access enforced on the server", "One-click demo logins", "CI on every push"],
    stack: ["Next.js", "Supabase", "Motion", "Tailwind"],
    categories: ["Full-stack", "Web"],
    group: "products",
    year: 2026,
    live: "https://news-central-task-website.vercel.app",
    repo: gh("News-Central-Task-Website"),
    featured: true,
  },
  {
    slug: "apex-retail",
    image: "/work/apex-retail.webp",
    focus: "Business data and reporting",
    title: "Apex Retail",
    summary:
      "Point of sale and profit tracker for small retailers: register, inventory with restock alerts, a customer debt ledger, daily Z-report and true P&L.",
    highlights: ["Profit after cost of goods, not only revenue", "Debt ledger for credit customers", "Recharts analytics"],
    stack: ["Next.js", "Prisma", "Recharts", "Tailwind"],
    categories: ["Full-stack", "Web"],
    group: "products",
    year: 2026,
    live: "https://sme-tracker-beige.vercel.app",
    repo: gh("sme-tracker"),
    featured: true,
  },
  {
    slug: "vaultside",
    focus: "Multi-tenant back end and enterprise identity",
    title: "Vaultside",
    summary:
      "Multi-tenant corporate learning platform with single sign-on (OIDC and SAML), SCIM user provisioning, a SCORM runtime, an audit log, and an AI assistant with citations that each tenant can switch on.",
    highlights: ["SSO and SCIM provisioning", "51 PostgreSQL migrations", "Audit log on every admin action", "CI on every push"],
    stack: ["Go", "PostgreSQL", "Next.js", "Docker"],
    categories: ["Full-stack", "Systems"],
    group: "backend",
    year: 2026,
    repo: gh("vaultside"),
    featured: true,
  },
  {
    slug: "payments-api",
    focus: "Payments reliability",
    title: "Payments API",
    summary:
      "Payments service built around the three things that keep money correct: idempotency keys so retries never double-charge, HMAC-signed webhooks that reject forged, replayed or out-of-order events, and reconciliation against the provider's settlement report.",
    highlights: ["Byte-for-byte idempotent replays", "Constant-time signature checks with secret rotation", "29 tests in CI"],
    stack: ["C#", "ASP.NET Core", ".NET 8"],
    categories: ["Systems"],
    group: "backend",
    year: 2026,
    repo: gh("aspnetcore-payments-api"),
  },
  {
    slug: "levelfolio",
    image: "/work/levelfolio.webp",
    focus: "Go back end, multi-role product",
    title: "Levelfolio",
    summary:
      "Gamified corporate learning platform built around an archive metaphor: modules are Files, lessons are 2-minute Index Cards, completion issues tamper-evident certificates.",
    highlights: ["Postgres row-level security", "Go services", "Design system: Quiet Paper, Loud Moments"],
    stack: ["Next.js 16", "React 19", "Go", "PostgreSQL"],
    categories: ["Full-stack"],
    group: "products",
    year: 2026,
    live: "https://levelfolio.vercel.app",
    repo: gh("levelfolio"),
    featured: true,
  },
  {
    slug: "kcal-coach",
    focus: "Offline-first mobile with on-device AI",
    title: "Kcal Coach",
    summary:
      "Calorie tracker for Nigerian and West African food. It stores data on the phone, works without a connection, and recognises meals with a free on-device AI plate scanner.",
    highlights: ["On-device TensorFlow Lite plate scan", "Local-first SQLite storage", "Strict TypeScript with Vitest tests"],
    stack: ["Expo", "React Native", "TypeScript", "SQLite", "TFLite"],
    categories: ["Mobile", "AI"],
    group: "mobile",
    year: 2026,
    repo: gh("kcal-coach"),
  },
  {
    slug: "iye",
    focus: "Data pipeline from paper receipts",
    title: "Iye",
    summary:
      "Offline-first receipt scanner for Lagos supermarkets. A vision model pulls line items from paper receipts, a custom normaliser matches local brands, and the app shows price differences and inflation across stores.",
    highlights: ["Retries with exponential backoff and model fallback", "Lagos brand normaliser", "Turborepo monorepo"],
    stack: ["Expo", "Node.js", "Supabase", "TypeScript"],
    categories: ["Mobile", "AI"],
    group: "mobile",
    year: 2026,
    repo: gh("lagos-price-intel"),
  },
  {
    slug: "lumen-grove",
    image: "/work/lumen-grove.webp",
    focus: "3D, shaders and Web Audio",
    title: "Lumen Grove",
    summary:
      "A generative sound garden. Plant glowing flora on a floating island and a sweeping ray of light plays each plant as a note: the island is a circular step sequencer, with distance from the centre as pitch and angle as time.",
    highlights: ["Sample-accurate sequencer on the audio clock", "Four synth voices from raw oscillators", "Custom shaders for ground, sky and grass", "Gardens shared in the URL"],
    stack: ["Next.js", "React Three Fiber", "GLSL", "Web Audio API", "GSAP"],
    categories: ["3D", "Web"],
    group: "3d",
    year: 2026,
    live: "https://lumen-grove-nine.vercel.app",
    repo: gh("lumen-grove"),
    featured: true,
  },
  {
    slug: "cc-sound",
    image: "/work/cc-sound.webp",
    focus: "3D on the phone",
    title: "Stage Sound Setup",
    summary:
      "Setup, teardown and patch lookup for a live sound team, with interactive 3D stage boxes and amp racks volunteers can rotate on their phones.",
    highlights: ["Patch list confirmed by the sound team", "Interactive 3D hardware", "Built for Sunday-morning use on phones"],
    stack: ["Next.js", "React Three Fiber", "Three.js", "Motion"],
    categories: ["3D", "Web"],
    group: "3d",
    year: 2026,
    live: "https://cc-sound-setup.vercel.app",
    repo: gh("cc-sound-setup"),
    featured: true,
  },
  {
    slug: "life-energy",
    image: "/work/life-energy.webp",
    focus: "Marketing site, 3D scene",
    title: "Life Energy",
    summary:
      "Concept site for a solar installer: a Three.js sunrise over a field of panels, scroll-driven motion and a light/dark switch.",
    highlights: ["Three.js hero", "Motion choreography"],
    stack: ["Next.js", "Three.js", "Motion"],
    categories: ["Web", "3D"],
    group: "3d",
    year: 2026,
    live: "https://life-energy-rho.vercel.app",
    repo: gh("life-energy"),
  },
  {
    slug: "afthonia",
    focus: "WordPress for a real business",
    title: "Afthonia Textiles",
    summary:
      "WordPress site for a Lagos circular-textiles company that turns textile waste into new products, with pages for its services, textile audits, sample sales and events.",
    highlights: ["Live client site", "Services, audit, sample-sale and events pages"],
    stack: ["WordPress"],
    categories: ["Web"],
    group: "web",
    year: 2026,
    live: "https://afthoniatextiles.ng",
  },
  {
    slug: "angular-sites",
    focus: "Angular client work",
    title: "Angular brand sites",
    summary: "A run of client marketing sites (Barnly, Coral, Toria, Foodeli, AquaGlow, Sunhive) built in Angular 17 to 20. Barnly is linked here; the others belong to clients and can be shown on request.",
    highlights: ["Angular 17 to 20", "Chart.js dashboards (Sunhive)"],
    stack: ["Angular", "TypeScript", "SCSS"],
    categories: ["Web"],
    group: "web",
    year: 2025,
    live: "https://barnly-iota.vercel.app",
    repo: gh("Barnly"),
  },
];
