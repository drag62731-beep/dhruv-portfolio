# DESIGN.md — Visual Language & Anti-Slop Rules

**Theme Name:** `4 PM Golden Sunlight + Black Pearl`  
**Character:** Warm editorial restraint, architectural precision, crisp hairline structure, high-contrast sunlit paper paired with deep charcoal ink.

---

## 1. Exact Color Palette (`tokens.css` Only)

| Role | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Page Background | 4 PM Sunlit Parchment | `#F5EFE6` | Primary document canvas |
| Elevated Surface | Warm Linen | `#FBF8F3` | Cards, drawers, form containers, navbar surface |
| Primary Ink / Dark Surface | Black Pearl Charcoal | `#1B1917` | Headlines, body ink, dark contrast stages, primary buttons |
| Muted Ink | Warm Slate | `#5C554E` | Secondary descriptions, captions, metadata labels |
| Hairline Border | Warm Stone | `#E2D8CA` | 1px structural dividers, card outlines, input borders |
| Brand Accent | 4 PM Amber | `#C86428` | Left button accent stripe, active dot indicators, key eyebrow accents |
| Brand Accent Hover | Deep 4 PM Amber | `#A94E18` | Interactive hover/active accent state |
| Semantic Success | Moss Green | `#2F6F4E` | Verified 15/15 badge, success banners |
| Semantic Warning | Ochre Amber | `#A6631B` | Caution / verification pending alerts |
| Semantic Danger | Terracotta Red | `#B33A2B` | Inline form validation errors |
| Semantic Info | Slate Blue | `#355C7D` | Neutral informational callouts |

---

## 2. Typography (2 Fonts Maximum)

1. **Display & Headings:** `Newsreader` (Serif, variable optical sizing, weights 400–600, italic available for editorial emphasis).
2. **Body & UI:** `Plus Jakarta Sans` (Geometric humanist sans, weights 400–700).
   - **Tabular Numbers:** Always set `font-variant-numeric: tabular-nums;` on metrics, step indices (`01`, `02`, `03`), percentages, prices, and table figures.
   - **Loading:** Load via Google Fonts with `&display=swap`.

---

## 3. Spatial Rhythm & Concentric Corner Radii

- **Spacing Scale:** `4px` base grid up to `128px` section breath (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128`).
- **Max Container Width:** `1200px` centered with responsive gutter (`20px` at `375px`, `32px`+ on desktop).
- **Concentric Geometry:**
  - Outer cards/containers use `--radius-outer` (`16px`).
  - Inner frames/tags/inputs padded by `12px`–`16px` inside outer containers use `--radius-inner` (`8px` or `4px`) so corners stay mathematically concentric (`inner = outer - padding`).
  - Architectural CTA buttons use crisp sharp/minimal corners (`--radius-sharp: 2px` or `4px`) to contrast cleanly against pill controls (`--radius-pill: 9999px`) like the top navbar CTA and master `MOTION ON / OFF` switch.

---

# What NOT to copy

**Bias Shield — Strict Prohibitions:**
- **Never copy third-party brand names** or agency taglines into copy, placeholders, or mockups.
- **Never copy faces or stock portraits** — use architectural diagrams, 2D dot-structure geometry, and typography instead of generic human stock photos.
- **Never use neon purple, electric cyan, or iridescent SaaS gradients.**
- **Never use emoji icons** (`🚀`, `✨`, `🔥`, `💡`) anywhere in UI headings, bullets, buttons, or cards — use clean, geometric 1.5px-stroke inline SVGs only.
- **Never use AI-generated logos** or decorative SVG mascot illustrations.
- **Never add floating decorative confetti**, sparkles, or random glowing blobs.

---

## 4. Slop Ban List

1. **Zero hardcoded `#hex` outside `tokens.css`** — every stylesheet and SVG uses CSS custom properties.
2. **Zero nested cards-inside-cards** — use clean 1-level surface elevation (`--bg-surface` on `--bg-page`) or hairline grid partitions, never boxed cards stacked inside boxed cards.
3. **Concentric corner radii strictly enforced** — inner corners must never exceed outer corners.
4. **Unified single accent color** — `#C86428` (`--accent-amber`) + `#A94E18` hover only. No rainbow pill tags.
5. **No fake testimonials or invented client metrics** — prototype metrics only (`15/15 Verified`, `0 Slop Audited`).
6. **Zero horizontal overflow at `375px`** — every flex/grid child uses `min-width: 0`.
7. **Every interactive target >= `44px`** with unmistakable `:focus-visible` outlines.
