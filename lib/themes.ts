/**
 * Theme registry — the single JS source of truth for the four templates.
 * UI colours live in app/globals.css as CSS custom properties (per theme × mode);
 * the values here are only what JavaScript needs (3D materials, meta theme-color, picker copy).
 */
export type ThemeId = "soft" | "grace" | "court" | "studio" | "circuit";
export type Mode = "light" | "dark";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  inspiration: string;
  nativeMode: Mode;
  scene: string;
  /** Colours used inside the WebGL scene, per mode. */
  three: Record<Mode, { primary: string; secondary: string; glow: string; bg: string }>;
  swatch: string[];
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  soft: {
    id: "soft",
    name: "Soft",
    tagline: "Minimal and quiet: warm paper, soft ink, one sage accent.",
    inspiration: "Calm",
    nativeMode: "light",
    scene: "A small matte clay cross, slowly turning",
    three: {
      light: { primary: "#E8E2D8", secondary: "#4F6354", glow: "#A9BBA9", bg: "#F7F5F2" },
      dark: { primary: "#D6CFC4", secondary: "#A9BBA9", glow: "#A9BBA9", bg: "#171615" },
    },
    swatch: ["#F7F5F2", "#2B2926", "#4F6354", "#E8E2D8"],
  },
  grace: {
    id: "grace",
    name: "Grace",
    tagline: "Editorial, warm and calm: ivory, ink and gold leaf.",
    inspiration: "Faith",
    nativeMode: "light",
    scene: "A glass cross inside slowly turning halo rings",
    three: {
      light: { primary: "#F4E3B5", secondary: "#9A6A12", glow: "#E9C46A", bg: "#FBF8F3" },
      dark: { primary: "#F7E7BE", secondary: "#E3B55B", glow: "#E3B55B", bg: "#14110D" },
    },
    swatch: ["#FBF8F3", "#1F1A14", "#9A6A12", "#E9C46A"],
  },
  court: {
    id: "court",
    name: "Court",
    tagline: "Bold, athletic and high-contrast: hardwood and game-ball orange.",
    inspiration: "Basketball",
    nativeMode: "dark",
    scene: "A basketball you can spin, bouncing on a shadowed court",
    three: {
      dark: { primary: "#E8621C", secondary: "#1A0E06", glow: "#FF6B1A", bg: "#0D0D0F" },
      light: { primary: "#E8621C", secondary: "#1A0E06", glow: "#C2410C", bg: "#FFF8F1" },
    },
    swatch: ["#0D0D0F", "#F7F5F2", "#FF6B1A", "#FDE68A"],
  },
  studio: {
    id: "studio",
    name: "Studio",
    tagline: "Moody and rhythmic: midnight violet, neon pink, vinyl black.",
    inspiration: "Music",
    nativeMode: "dark",
    scene: "A spinning vinyl record with a pulsing equaliser ring",
    three: {
      dark: { primary: "#A78BFA", secondary: "#F472B6", glow: "#A78BFA", bg: "#0A0816" },
      light: { primary: "#6D28D9", secondary: "#DB2777", glow: "#8B5CF6", bg: "#F7F5FF" },
    },
    swatch: ["#0A0816", "#F1EEFF", "#A78BFA", "#F472B6"],
  },
  circuit: {
    id: "circuit",
    name: "Circuit",
    tagline: "Technical and precise: terminal green on deep black, monospace details.",
    inspiration: "Tech",
    nativeMode: "dark",
    scene: "A wireframe node network that follows your cursor",
    three: {
      dark: { primary: "#34D399", secondary: "#22D3EE", glow: "#34D399", bg: "#050A07" },
      light: { primary: "#047857", secondary: "#0E7490", glow: "#10B981", bg: "#F4FBF6" },
    },
    swatch: ["#050A07", "#DCFCE7", "#34D399", "#22D3EE"],
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

/** Change this one line to choose the template visitors land on. */
export const DEFAULT_THEME: ThemeId = "soft";

/** Set to false to lock the site to DEFAULT_THEME and hide the template picker. */
export const ALLOW_VISITOR_THEME_SWITCH = false;

export const STORAGE_KEYS = { theme: "op-theme", mode: "op-mode" } as const;

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && v in THEMES;
}
