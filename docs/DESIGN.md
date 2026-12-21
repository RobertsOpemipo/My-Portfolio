# Design system

One identity, light and dark. Minimal, cool and soft, with one memorable element: the boy.

## Palette

| Name | Light | Dark | Use | Contrast |
|---|---|---|---|---|
| Fog | `#E8EAED` | `#15161A` | Page background | n/a |
| Paper | `#F6F7F8` | `#1D1F24` | Raised surfaces | n/a |
| Ink | `#1A1C22` | `#E8EAED` | Text, primary buttons | 14.1:1 / 15.0:1 on fog |
| Graphite | `#565C68` | `#9AA0AB` | Secondary text | 5.6:1 / 6.9:1 |
| Line | `#CDD1D7` | `#2A2D34` | Decorative rules only | n/a |
| Control | `#80868F` | `#6A707C` | Input and button borders | 3.0:1 / 3.6:1 |
| Lilac | `#C9B8FF` | `#B8A5FF` | The one accent: loading bar, the boy's hoodie, text selection | Ink on lilac 9.6:1 |
| Violet | `#4B36C9` | `#C9B8FF` | Accent as text ("Visit site") | 6.5:1 / 10.1:1 |

Why: a cool fog instead of the cream and terracotta that most portfolios default to. Lilac is soft enough to stay quiet and unusual enough to be remembered. It appears in only three places.

## Type

**Mona Sans** (variable, weight 200–900, width 75–125) is the only family.

- Name: width 125, weight 600, `clamp(3.4rem, 16.5vw, 13rem)`, line-height 0.84, tracking -0.045em.
- Section headings: width 125, 36–48px, tracking -0.03em.
- Project titles and lede: width 112.5, 28px.
- Body: width 100, 17px / 1.55, measure ≤ 60ch.
- Small: 14px for years, tools and footer.

The width axis gives the headings their personality, so no second typeface is needed.

## The boy

Built from primitives in `components/three/Boy.tsx`, so there is no model download. He appears in three places:

1. **Loading screen:** walks the bar as it fills, turns and waves at 100%, then the screen lifts. Shown once per browser session. Progress tracks real loading (fonts, page load, 3D ready), runs for at least 1.7s and at most 6s. With reduced motion turned on, he stands still and the bar fills quickly.
2. **Hero:** stands at the end of "Roberts", sized in `em` so he scales with the name. He watches the cursor and waves when you hover or tap him.
3. **404:** the bar has broken off, and he looks around scratching his head.

## Rules

- No icons beside labels, no all-caps eyebrows, no monospace tags, and no arrows on links.
- The only hover motion is the underline drawing in from the left.
- One primary button per view (ink fill). Everything else is a text link.
- Structure comes from a hairline above each project row. There are no cards.

## Motion

One ease for entrances, `cubic-bezier(0.19, 1, 0.22, 1)`. Only transform, opacity and filter are animated. Every effect is turned off under `prefers-reduced-motion`. The hidden starting states only apply once JavaScript is running (`.js`), so the page still reads without JS.

| Effect | Where | Component |
| --- | --- | --- |
| Letters rise out of a mask | Hero name, section headings | `motion/Text.tsx` → `Rise` |
| Words sharpen from a blur | Hero intro | `Blur` |
| Letters roll to a copy on hover | Nav, buttons, project titles, email, footer links | `Roll` (parent gets `roll-host`) |
| Rotating word | Hero lede ("building web apps / APIs / …") | `RotatingWord` |
| Scroll-linked reading | About paragraphs | `ScrollWords` |
| Velocity marquee | Stack band under the hero | `VelocityMarquee` |
| Text scramble | "Copy email address" → "Copied to clipboard" | `useScramble` |
| Cursor badge | "Visit" / "Code" / "Write" over rows and the email | `CursorBadge` |
| Sliding filter pill, list re-flow | Project filters | motion `layoutId`, `AnimatePresence` |
| Curtain footer with rising wordmark | Footer | `Footer.tsx` |
| Inertial scroll | Whole page | `SmoothScroll` (Lenis) |

### The boy
- Rigged with knees and elbows. Every joint eases toward its target pose, so walk, idle, wave, cheer and lost blend into each other.
- In the loader he kicks up dust at each step, hops when the bar fills, then waves.
- In the hero he walks in from the right edge, stops at the end of the name and waves. Afterwards his head follows the cursor anywhere on the page.
- Hovering or clicking the name makes him wave again.

### 3D footer

The footer wordmark is your name in 3D, with the boy sitting on the O. Letters rise from the centre out as the curtain opens and the word turns slightly toward the cursor. He waves goodbye each time the footer opens fully, and again when the cursor comes near him.

Where the cursor passes, the letters break into particles that burst out, drift, and settle back into the letter over about two seconds (`components/three/Dissolve.ts`). The cursor lays a trail of up to 16 fading points; the solid letters' shader eats away near the trail with a grainy edge, and particles sampled on the letters' surfaces (36,000 on desktop, 14,000 on phones) fly out there. All of it runs on the GPU. Phones can't hover, so the first time the footer opens a sweep runs across the word by itself. Reduced motion turns the particles off.

- Letter outlines are baked into `components/three/wordmark-glyphs.json` (about 3 KB) by `scripts/wordmark-glyphs.mjs`, from Mona Sans at weight 600 and width 125. Re-run it if the name or font changes.
- The 3D loads only when the footer is about two screens away, and renders only while the footer is showing.
- Until it is ready, and on devices without WebGL, the same word shows as text. With reduced motion the scene renders once, still, with the boy sitting.
- On phones the boy is drawn larger and the box is taller, so he stays visible.

### Project groups

Work is split into five tabs (Products, Back end, Mobile & AI, 3D & creative, Client sites) so no more than four rows show at once. Each project has a `group` in `lib/projects.ts`; the tab labels come from `groups` there. The active tab gets a spring-animated ink pill, and arrow keys, Home and End move between tabs.

### Project previews
- Screenshots live in `public/work/<slug>.webp` (1200×611).
- On desktop, a card follows the cursor over a project row, leans with its speed, and crossfades between rows (`ProjectPreview`).
- On touch screens the same image sits inside the row.

## Case studies

`/work/[slug]` pages, generated statically from `lib/case-studies.ts` (Vaultside and the Payments API). Each follows the same order: the problem, the decisions with their trade-offs, what broke (or where it would break today), and what I'd change. Rows on the home page that have a case study get a "Case study" tag, and their title links to the study instead of the site. Keep every claim checkable against the repo; numbers (tables, migrations, tests) are counted from the source, not estimated.
