# Opemipo Roberts: Portfolio

Next.js 16 · Tailwind CSS 4 · Three.js / React Three Fiber · Motion. Four switchable templates with 3D heroes.

| Template | Inspiration | 3D hero | Preview |
|---|---|---|---|
| Grace | Faith | Glass cross in halo rings | `/?theme=grace` |
| Court | Basketball | Tap-to-spin basketball | `/?theme=court` |
| Studio | Music | Spinning vinyl + equaliser | `/?theme=studio` |
| Circuit | Tech | Wireframe node network | `/?theme=circuit` |

## Make it yours
- **Choose your template:** `DEFAULT_THEME` in `lib/themes.ts` (and set `preload: true` on that template's font in `app/layout.tsx`).
- **Lock the template:** `ALLOW_VISITOR_THEME_SWITCH = false`.
- **Your details:** `lib/profile.ts` (add your public email and socials).
- **Projects:** `lib/projects.ts`.

## Run
```bash
npm install
npm run dev
```

Full strategy (responsive, performance, design tokens, a11y, rollout, QA): [docs/PLAN.md](docs/PLAN.md).
