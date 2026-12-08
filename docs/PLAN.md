# Portfolio Plan: Opemipo Roberts

**Target:** a personal portfolio for recruiters, clients and church or community partners. Most of them arrive from a link on a phone (WhatsApp, LinkedIn, X), so the site is built mobile-first.

**Update:** the default is now **Soft**: minimal and warm, with a sage accent `#4F6354` on paper `#F7F5F2`, light Fraunces headings, a single matte clay cross, projects as a plain index list, no marquee, glow or grain, and template switching turned off. Contrast: fg 13.3:1, muted 4.9:1, button 6.5:1 (light); 14.8 / 6.8 / 8.9 (dark). Grace, Court, Studio and Circuit remain in the code as alternatives.

**Status:** implemented in this repo. Each section below describes what was built, the values it uses, and what to do next.

---

## 1. Executive Summary

The new portfolio is a single, statically pre-rendered Next.js 16 page with four switchable templates: **Grace** (faith), **Court** (basketball), **Studio** (music) and **Circuit** (tech). Each template has its own palette, typefaces, layout variations and procedural Three.js hero scene. The templates share one token architecture: semantic CSS custom properties per *theme × mode*, exposed to Tailwind v4 as utilities, so a new template is about 20 lines of CSS. The 3D is progressive enhancement. The text hero is the LCP element and renders with no JavaScript, and WebGL loads only after the browser is idle, on capable devices, while the hero is on screen. The projects come from your real GitHub repos and Vercel deployments: 14 builds, 8 with live demos. The approach replaces your older `my-portfolio` and `opemipopage` sites. Nothing there was reused, because they predate your current stack (Next 16, Tailwind 4, Motion, R3F).

---

## 2. Responsive Strategy

### Approach: mobile-first
Your audience reaches you mostly through phone links, and your own recent work (TaskDeck, Apex Retail, Kcal Coach) is mobile-heavy. Base styles target 320px, and `min-width` queries add layout.

### Breakpoints (Tailwind v4 defaults, plus one)
| Token | Min width | What changes |
|---|---|---|
| base | 320px | 1 column, bottom tab bar, 3D stage above the copy, capped at `40svh` |
| `xs` | 360px | (available for fine-tuning small Androids) |
| `sm` | 640px | 2-column project grid, 2-column form |
| `md` | 768px | Top nav replaces bottom nav; hero becomes 12-col split (7/5) |
| `lg` | 1024px | Filters and search on one row; 4-col bento; contact 5/7 split |
| `xl` | 1280px | 3-column project grid; 4-up template gallery |
| 1440px+ | n/a | Content capped at `--maxw: 80rem` (1280px) and centred. Gutters grow fluidly. |

Why these: 768px is where a thumb-reach bottom bar stops being better than a top bar (tablet portrait). 1280px is the widest a 3-up card grid stays readable (about 400px cards).

### Fluid scaling
- **Type:** `clamp()` scale from ratio 1.25 at 320px to 1.333 at 1440px (`--text-step--1 … --text-step-5`). The hero H1 runs from 2.6rem to 5.6rem with no breakpoint jumps.
- **Space:** `--section-y: clamp(4rem, 3rem + 5vw, 8rem)`, `--gutter: clamp(1rem, .6rem + 2vw, 2.5rem)`.
- **Viewport units:** `svh` for the hero (stable when the mobile URL bar shows or hides), `dvh` for `body` min-height and the dialog max-height. `lvh` is not used: it causes overflow under collapsing toolbars.

### Touch, hover, keyboard
- Every interactive target is **at least 44×44px** (`min-h-11`, `size-11`). The bottom-nav cells are 64px tall.
- Hover effects sit behind `@media (hover:hover) and (pointer:fine)`, so touch screens never get stuck hover states.
- The 3D canvas uses `touch-action: pan-y` and reads `state.pointer` without capturing it, so **scrolling over the 3D on a phone always scrolls the page**. A common R3F mistake is using OrbitControls in a hero, which traps the scroll gesture.
- Keyboard: skip link, visible `:focus-visible` ring (2px, accent-ink, 3px offset), arrow keys in the template radiogroup, Esc/backdrop to close the native `<dialog>` (focus trap and return come built in).

### Notches and safe areas
`viewport-fit=cover` plus `env(safe-area-inset-*)` on the header (top), bottom nav (bottom), container (left/right in landscape) and footer.

### Images
The cards use **generated gradient covers** with no image downloads, which gives a stable aspect ratio and adds nothing to LCP. When you add real screenshots (Apex Retail already has `public/screenshots/*.png` in its repo):
- Use `next/image` with `sizes="(min-width:1280px) 400px, (min-width:640px) 50vw, 100vw"`. It serves AVIF/WebP via `srcset` automatically.
- For art direction, wrap in `<picture>` with a tall crop `<source media="(max-width:639px)">` for phones and a wide crop for desktop.
- Keep `aspect-[16/9]` on the wrapper so images never cause layout shift.

---

## 3. Performance Blueprint

### Targets
| Metric | Target | How it's met |
|---|---|---|
| LCP | < 2.5s (aim < 1.5s on 4G) | LCP is the H1 text, statically pre-rendered. The display font is preloaded with a size-adjusted fallback. No hero image. |
| INP | < 100ms (target; Google's "good" bar is 200ms) | Search uses `useDeferredValue`. Filtering is pure in-memory. WebGL runs off the input path. |
| CLS | < 0.1 (aim 0) | Theme resolved **before paint** by an inline script. Template variants are CSS-only (`grace:`, `court:` … variants), so the server HTML never re-lays out. The 3D stage is a fixed `aspect-square` box. |
| Animation | 60fps | Only `transform`/`opacity` animate. The marquee and shimmer are compositor-only. |
| JS (initial) | < 130 kB gz | three.js and R3F are in a separate chunk via `next/dynamic(ssr:false)`. |

### Techniques in place
- **Code splitting:** `HeroCanvas` is dynamically imported and mounted only after `requestIdleCallback` (1.5s timeout).
- **Capability gating:** no WebGL when `navigator.connection.saveData` is on, when `deviceMemory < 2`, or when WebGL is unavailable. The CSS poster glow remains as the fallback.
- **Render-loop budget:** `frameloop="never"` when the hero is scrolled away (zero GPU), `"demand"` (one frame) under reduced motion, DPR `[1, 1.75]` with `PerformanceMonitor` dropping to 1 when FPS declines. The canvas falls back to the poster on `webglcontextlost`.
- **Procedural assets only:** no GLTF, no HDRI downloads. Grace's environment uses local `Lightformer`s, and the basketball's pebble bump map is a 128px canvas texture.
- **CSS containment:** `contain: layout paint style` on the projects section, and `content-visibility: auto` with `contain-intrinsic-size` on the below-the-fold sections (About, Templates, Contact).
- **Fonts:** six variable families self-hosted by `next/font`. Only Inter and the default template's display face preload. The others load when their template is picked.
- **Offline:** `public/sw.js` (production only, registered 3s after load). Navigations are network-first with a fallback to the cached `/`, and hashed `_next/static` assets are cache-first. After one visit, the site opens offline. Bump `VERSION` in `sw.js` if you change caching rules.

### Assessment of your current sites
I couldn't load your live sites from this session (the network sandbox blocked `*.vercel.app`), so I measured nothing there. Reading the code, the likely bottlenecks in your existing projects are:
1. **CRA sites (TREMLANDING, cider-global-ltd):** Create React App is deprecated. These ship client-only bundles with no pre-rendering, so expect slow LCP. Migrate them to Vite or Next if you keep them public.
2. **Angular 17 sites:** fine, but check that each has `@angular/ssr` or prerendering enabled. If not, LCP waits for JS.
3. **`opemiporoberts-financial-dashboard` and `my-portfolio`:** Vercel Authentication is set to protect production deployment URLs. Visitors on the main domain are fine, but anyone you send a deployment URL to hits a login wall. Check this before you share links.
4. **`4ruitnaturel`:** the latest production deployment is in **ERROR** state.

**Measure next:** enable Vercel Speed Insights on the new project (real-user Core Web Vitals) and run `npx unlighthouse --site <url>` before launch.

---

## 4. Design System Specification

### Token architecture (3 layers)
1. **Primitives:** raw hex values inside each `[data-theme][data-mode]` block in `app/globals.css`.
2. **Semantic:** `--bg`, `--bg-elev`, `--bg-sunken`, `--fg`, `--fg-muted`, `--border`, `--accent`, `--accent-fg`, `--accent-ink`, `--accent-2`, `--e1…e3`, `--r-card`, `--r-control`, `--theme-font-display/body`.
3. **Utilities:** `@theme inline` maps them to Tailwind (`bg-bg`, `bg-elev`, `text-muted`, `border-line`, `bg-accent`, `text-accent-ink`, `rounded-card`, `shadow-e2`, `font-display`).

**Rule:** components use only semantic utilities, never hex values or `zinc-*` classes. The one exception is project cover gradients, which are content.

### Palettes (theme × mode)
| Theme | Native | bg / fg | accent (button) | accent-ink (text) | Pairing contrast |
|---|---|---|---|---|---|
| Grace | light | `#FBF8F3` / `#1F1A14` | `#9A6A12` + white | `#8A5F0F` | fg 16:1, muted 6.9:1, button 4.7:1, ink 5.3:1 |
| Grace | dark | `#14110D` / `#F5EFE6` | `#E3B55B` + `#1A1206` | `#E8C27A` | button 9.7:1, ink 11.1:1 |
| Court | dark | `#0D0D0F` / `#F7F5F2` | `#FF6B1A` + `#160800` | `#FF8A47` | button 6.9:1, ink 8.3:1 |
| Court | light | `#FFF8F1` / `#1A120B` | `#C2410C` + white | `#B23A0A` | button 5.2:1, ink 5.7:1 |
| Studio | dark | `#0A0816` / `#F1EEFF` | `#A78BFA` + `#0E0820` | `#C4B5FD` | button 7.2:1, ink 10.7:1 |
| Studio | light | `#F7F5FF` / `#160F33` | `#6D28D9` + white | `#5B21B6` | button 7.1:1, ink 8.3:1 |
| Circuit | dark | `#050A07` / `#DCFCE7` | `#34D399` + `#03140B` | `#4ADE80` | button 9.9:1, ink 11.5:1 |
| Circuit | light | `#F4FBF6` / `#06210F` | `#047857` + white | `#065F46` | button 5.5:1, ink 7.3:1 |

**Why `accent` and `accent-ink` are separate:** bright brand colours (gold, orange) fail 4.5:1 as body-size text on light backgrounds. `accent` is for fills, and `accent-ink` is the darker or lighter text variant that passes AA. This is the most common contrast mistake in themed sites.

### Typography
| Theme | Display | Body | Treatment |
|---|---|---|---|
| Grace | Fraunces (variable serif) | Inter | Sentence case, balanced |
| Court | Bricolage Grotesque | Bricolage Grotesque | H1/H2 uppercase, -0.03em |
| Studio | Syne | Inter | Wide geometric display |
| Circuit | JetBrains Mono | Space Grotesk | -0.04em, terminal cues |

Body text is 16–18px fluid with line-height 1.6 and a measure of 56–62ch. Every theme uses JetBrains Mono for kickers, years and tech chips.

### Spacing, radius, elevation, motion
- **Spacing:** 4px base (Tailwind's `0.25rem` unit). Component padding steps 16 → 20 → 24 → 32. Section rhythm is fluid 64→128px.
- **Radius philosophy:** carries personality. Grace 20px cards with pill controls (soft, liturgical arches). Court 12/8px (athletic, squared). Studio 28px with pills (vinyl-round). Circuit 4px (engineered).
- **Elevation:** `e1` resting cards, `e2` raised (scrolled nav, primary CTA, form), `e3` hover lift and dialogs. In dark mode, shadows switch to a **1px white hairline plus a deep shadow**, because plain shadows are invisible on near-black.
- **Motion tokens:** `--dur-1 150ms` (press/hover), `--dur-2 250ms` (chips, toggles, filter re-layout), `--dur-3 400ms` (dialogs, theme cross-fade), `--dur-4 700ms` (section reveal). Easing is `cubic-bezier(.22,1,.36,1)` (expo-out) for entrances and `cubic-bezier(.34,1.56,.64,1)` (spring) reserved for playful confirmations. The press state is `scale(.97)`.

### Iconography and illustration
- Inline SVG icon set (`components/Icons.tsx`): 24px grid, **1.75px stroke**, round caps and joins, `currentColor` only, `aria-hidden` by default. Do not mix in filled icon packs. If you need more icons, take them from Lucide, which uses the same geometry. Most of your repos already depend on `lucide-react`.
- Illustration is the 3D scenes plus generated gradient covers with two-letter glyphs. Abstract and geometric, so no stock photos.

### Component consistency rules
1. Interactive height is 44px minimum (48px for primary CTAs).
2. Buttons: primary = `bg-accent text-accent-fg`; secondary = `border-line`, with `border-accent` on hover; never more than one primary per view.
3. Cards always use `rounded-card border-line bg-elev shadow-e1`, plus `.lift` if clickable.
4. Every external link carries `target=_blank rel="noopener noreferrer"` and an sr-only "(opens in a new tab)".
5. **Legacy components:** when porting pieces from your older sites (Angular brand sites, CRA landing pages), replace any hard-coded colours with semantic utilities first and wrap them in the same `container-x` / `section-y` primitives.

---

## 5. UX/UI Pattern Library Plan

| Pattern | Implementation |
|---|---|
| **Hierarchy & scannability** | One H1. Every section uses the kicker → H2 → intro → content pattern (`SectionHeading`). Stats row under the hero for quick proof. Wide featured card (TaskDeck) breaks the grid rhythm. |
| **Feedback & affordance** | Press scale, hover lift (pointer only), active filter fill, `aria-pressed` chips. Spinner and `aria-busy` on submit. The 3D fades in over 700ms behind a poster glow. `.skeleton` shimmer utility is ready for async data (e.g. a future GitHub activity feed). |
| **Micro-interactions** | Court: tap the ball to spin it. Studio: equaliser bars in the kicker. Grace: halo rings and sparkles. Circuit: the network follows the cursor. Theme switch cross-fades via the View Transitions API. |
| **Navigation** | ≥768px: floating top pill, transparent until scrolled, then frosted. <768px: 5-tab bottom bar (Home/Work/About/Contact/Theme) in the thumb zone. **Wayfinding:** scroll-spy sets `aria-current="location"` plus an accent underline. Breadcrumbs aren't needed on a one-pager. Add them when you add `/work/[slug]` case-study pages (phase 2). |
| **Forms** | Correct input types (`email`, `inputMode`, `autoComplete`, `enterKeyHint`), validation **on blur and then live**, errors linked via `aria-describedby` with `role=alert`, focus moves to the first invalid field on submit, success state, character-count hint on the message field. |
| **Motion** | Purposeful only: reveal on scroll (once), layout animation when filtering, theme cross-fade. `prefers-reduced-motion` gets fades without translation, a static single-frame 3D scene, and a global CSS kill-switch. |
| **Empty states & edge cases** | Zero search results get an illustrated message plus a "Show all projects" action. No WebGL leaves the poster. Lost WebGL context falls back gracefully. A missing email shows a GitHub fallback note. 404 ("Air ball") and error boundary pages have recovery actions. Offline serves the cached shell. |

### Accessibility checklist (WCAG 2.1 AA)
- [x] Text contrast ≥ 4.5:1 (body) and ≥ 3:1 (large/UI) in all 8 palettes. See the table above.
- [x] Skip link; landmarks (`header`, two labelled `nav`s, `main`, `footer`); one H1, logical H2/H3.
- [x] `:focus-visible` ring on everything; no `outline:none` without a replacement.
- [x] Template picker is a proper `radiogroup` with roving tabindex and arrow keys.
- [x] Native `<dialog>` handles the focus trap, Esc and inert background.
- [x] Decorative 3D, glyphs and duplicate marquee are `aria-hidden`.
- [x] Live region announces the filtered result count.
- [x] Targets ≥ 44px; no hover-only information.
- [x] Reduced motion respected (CSS, Motion, and the WebGL frameloop).
- [ ] **To do:** run axe DevTools on every template × mode (8 runs), and test with VoiceOver (iOS) and TalkBack (Android).

---

## 6. Technical Architecture

### Stack (and why)
| Layer | Choice | Reason |
|---|---|---|
| Framework | **Next.js 16 App Router**, fully static (`○`) | Already your main stack. Static means zero cold start and global CDN caching on Vercel. |
| Styling | **Tailwind CSS v4 + CSS custom properties** | Utility-first matches your repos. Tokens in CSS (not CSS-in-JS) mean theme switches touch no React state and cost no runtime. |
| 3D | **three r187 + @react-three/fiber 9 + drei** | You already use R3F in `cc-sound-setup`; declarative scenes and the same mental model as React. |
| Motion | **motion** (`motion/react`) | Used across your recent repos; `useReducedMotion` built in. |
| Hooks | Local hooks modelled on **usehooks.com** (`useMediaQuery`, `useInView`, `useScrollSpy`) | SSR-safe (`useSyncExternalStore`). Avoids the package's client-only assumptions. |
| Hosting | Vercel | Your existing team account. |

**Not added on purpose:** no CMS (14 projects fit in a typed file), no CSS-in-JS, no UI kit. Your reference libraries were used as pattern sources: uiverse/uiarc for button press and hover treatments, footer.design for the oversized-wordmark footer, beui motion for the reveal and layout-animation timings.

### Folder structure
```
app/            layout (fonts, pre-paint theme script, metadata), page, globals.css (tokens), manifest, robots, 404, error
components/     Nav, Hero, Projects, About, Templates, TemplateCards, Contact, Footer, Reveal, SectionHeading, Icons, ThemeProvider, ThemeScript, SWRegister
components/three/ HeroCanvas (WebGL host + perf guards), Scenes (4 procedural scenes)
hooks/          useMediaQuery, useInView, useScrollSpy
lib/            themes.ts (registry + DEFAULT_THEME), profile.ts (your copy), projects.ts (your work)
public/         sw.js, icon.svg
docs/           PLAN.md (this file)
```

### Theming implementation
1. `ThemeScript` (inline in `<head>`) reads `?theme=` → localStorage → `DEFAULT_THEME` and sets `data-theme` / `data-mode` on `<html>` **before first paint**.
2. CSS resolves the palette from those attributes. Tailwind custom variants (`grace:`, `court:`, `studio:`, `circuit:`) handle layout differences in CSS.
3. `ThemeProvider` mirrors the state in React (for the 3D colours and the Studio tracklist) and persists choices.
4. **To pick your template:** edit `DEFAULT_THEME` in `lib/themes.ts`. To lock it, set `ALLOW_VISITOR_THEME_SWITCH = false`. Shareable previews: `/?theme=court`.

### Responsive testing strategy
- **Automated:** Playwright screenshot matrix of 4 templates × 2 modes × {375, 768, 1024, 1440} widths, plus `@axe-core/playwright` per page. Add it to CI (Vercel CI or GitHub Actions) and fail on new axe violations.
- **Real devices (minimum):** iPhone SE (small and notch-less), iPhone 15 (Dynamic Island, Safari URL bar), a mid-range Android (e.g. Samsung A-series, the usual phone in Nigeria) on Chrome with "Lite mode", an iPad in portrait, and a 1440p desktop.
- **Throttled:** Lighthouse mobile (Moto G Power, 4G slow), plus Chrome DevTools CPU 6× to confirm the 3D downgrades.
- **Gap today:** none of your repos except TaskDeck have CI. Start here.

---

## 7. Phased Rollout Plan

| Phase | Scope | Exit criteria |
|---|---|---|
| **MVP (done, this repo)** | 4 templates, 3D heroes, real project data, responsive nav, filters and search, contact form, offline shell, deploy | Builds static. No console errors in all 4 templates on desktop and mobile. |
| **1. Personalise (1–2 days)** | Pick `DEFAULT_THEME`; add your public email in `lib/profile.ts`; add LinkedIn/X/Instagram/SoundCloud links; a real photo in About; replace the gradient covers with screenshots via `next/image`; connect a custom domain | Content review by a friend; Lighthouse ≥ 95 on mobile |
| **2. Depth (1 week)** | `/work/[slug]` case-study pages (problem → approach → result, with breadcrumbs); OG images per project (`opengraph-image.tsx`); a "Now playing" Spotify widget for Studio; real contact delivery with a server action and an email provider from the Vercel Marketplace (e.g. Resend), with BotID protecting it | Each featured project has a case study |
| **3. Optimise (ongoing)** | Speed Insights + Web Analytics; Playwright + axe CI matrix; fix your older sites (4ruitnaturel deploy error, deployment-URL protection on 2 projects, CRA migrations) | p75 LCP < 2.0s, INP < 100ms, CLS < 0.05 from real users |

### Integration pitfalls to avoid
1. **Theme flash or CLS:** never decide the theme in `useEffect` alone. Keep the inline script.
2. **Hydration mismatch:** don't render theme-specific *text* in server components from client state. Use CSS variants, as the hero does.
3. **Scroll-jacking 3D:** don't add `OrbitControls` or `PresentationControls` to the hero on touch devices.
4. **Stale service worker:** bump `VERSION` in `sw.js` when changing caching. Never cache HTML cache-first.
5. **Accent-as-text contrast:** use `text-accent-ink`, not `text-accent`, for text on light backgrounds.
6. **Font bloat:** if you remove templates, delete their `next/font` imports too.

---

## 8. Quality Checklist (pre-launch)

**Responsiveness**
- [ ] 320, 360, 375, 390, 414, 768, 1024, 1280, 1440 and 1920px: no horizontal scroll (`document.documentElement.scrollWidth === innerWidth`)
- [ ] Landscape phone: safe-area padding on the left/right edges; bottom nav doesn't cover content
- [ ] iOS Safari: URL bar collapse doesn't resize the hero (svh); dialog fits within `85dvh`
- [ ] Text zoom 200%: no clipped text; nav still usable

**Interaction & a11y**
- [ ] Full keyboard pass: skip link → nav → CTAs → filters → cards → form → footer
- [ ] axe: 0 violations × 4 templates × 2 modes
- [ ] VoiceOver/TalkBack read the hero, filter count and form errors correctly
- [ ] Reduced motion on: no translation, 3D static

**Performance**
- [ ] Lighthouse mobile ≥ 95 performance, 100 a11y/best practices/SEO
- [ ] Initial JS < 130 kB gz (`next build` output, or `@next/bundle-analyzer`)
- [ ] 3D chunk loads only after idle (DevTools network waterfall)
- [ ] With Save-Data on, no three.js chunk is requested

**Content & ops**
- [ ] Email set, or the GitHub fallback intended
- [ ] Every "Live demo" link opens publicly (no Vercel login wall)
- [ ] Custom domain + `metadataBase` correct; OG preview checked in WhatsApp and LinkedIn
- [ ] Offline: visit once, go offline, reload; the page still renders
