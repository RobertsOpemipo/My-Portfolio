# Opemipo Roberts: Portfolio

Next.js 16 · Tailwind CSS 4 · Three.js / React Three Fiber · Motion. A minimal, soft default ("Soft") plus four alternative templates, each with a 3D hero.

| Template | Inspiration | 3D hero | Preview |
|---|---|---|---|
| **Soft** (default) | Calm, minimal | Small matte clay cross, slowly turning | `/` |
| Grace | Faith | Glass cross in halo rings | `/?theme=grace` |
| Court | Basketball | Tap-to-spin basketball | `/?theme=court` |
| Studio | Music | Spinning vinyl + equaliser | `/?theme=studio` |
| Circuit | Tech | Wireframe node network | `/?theme=circuit` |

## Make it yours
- **Choose your template:** `DEFAULT_THEME` in `lib/themes.ts` (and set `preload: true` on that template's font in `app/layout.tsx`).
- **Let visitors switch templates:** `ALLOW_VISITOR_THEME_SWITCH = true` (off by default).
- Previews of the alternatives (`/?theme=court`) only work when switching is on.
- **Your details:** `lib/profile.ts` (add your public email and socials).
- **Projects:** `lib/projects.ts`.

## Run
```bash
npm install
npm run dev
```

Full strategy (responsive, performance, design tokens, a11y, rollout, QA): [docs/PLAN.md](docs/PLAN.md).
