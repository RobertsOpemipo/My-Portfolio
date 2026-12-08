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
