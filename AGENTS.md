# AGENTS.md — Dhruv Portfolio & Studio Repository Rules

This file holds permanent L1 engineering rules for `C:\Users\lenovo\Desktop\dhruv-portfolio`. Every AI agent and human contributor must read this file before modifying code.

---

## 1. Architecture & Stack Constraints (L1 Permanent)

- **Plain Web Stack Only:** Use plain HTML5, CSS3, and vanilla JavaScript only.
- **Forbidden Tools & Frameworks:** NO React, NO Next.js, NO Vue, NO Tailwind CSS, NO TypeScript build pipelines, NO npm/Vite/Webpack bundlers, NO CSS-in-JS.
- **Static Layout First (Phase 1 & Phase 2):** Build all page geometry, typography, spacing, and responsive layouts statically before adding motion. Do NOT include GSAP, `<canvas>` animation loops, scroll-jacking, or keyframe entrance animations until Phase 3 is explicitly started.

---

## 2. Design Token & Color Discipline

- **ZERO Hardcoded `#hex` Outside `tokens.css`:** Every color in `design-system.css`, `mockup-options.css`, `styles.css`, inline SVGs, and JS-rendered markup must reference CSS custom properties defined in `tokens.css` (e.g. `var(--bg-page)`, `var(--ink-primary)`, `var(--accent-amber)`).
- **Single Brand Accent:** Only `#C86428` (4 PM Amber, `--accent-amber`) and its hover state `#A94E18` (`--accent-amber-hover`) may be used for brand emphasis. Never introduce competing purple, cyan, teal, or neon gradients.
- **Typography Cap:** Maximum 2 font families — `Newsreader` (editorial display/headings) and `Plus Jakarta Sans` (body/UI). All numeric metrics, indices, counts, and stats must use `font-variant-numeric: tabular-nums`.
- **Concentric Corner Radii:** When nesting a surface or frame inside a padded container, maintain concentric geometry (`inner-radius = outer-radius - padding`) using the token variables (`--radius-outer`, `--radius-inner`, `--radius-pill`, `--radius-sharp`). Avoid nested cards-inside-cards.

---

## 3. Mobile-First 375px Overflow & Accessibility Guards

- **Zero Horizontal Scroll at `375px`:**
  - Set `overflow-x: hidden;` on both `html` and `body` (or `overflow-x: clip` with fallback `overflow-x: hidden` where sticky elements need clipping without breaking `position: sticky`).
  - Apply `box-sizing: border-box;` universally (`*, *::before, *::after`).
  - Apply `min-width: 0;` on all flex and grid children that contain text, code, inputs, or SVG frames so long content wraps rather than widening columns.
  - Constrain media and SVGs with `max-width: 100%; height: auto;`.
- **Semantic HTML Only:**
  - Use `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
  - Use native `<button type="button">` / `<button type="submit">` for actions, `<a href>` for navigation, `<input>`, `<select>`, `<textarea>`, and explicit `<label for="...">` bindings. Never make clickable `<div>` or `<span>` controls.
  - Use `aria-pressed="true|false"` on toggle switches and interactive capability tabs.
  - Use `aria-expanded="true|false"` and `aria-controls` on accordions and mobile menu drawers.
- **Touch & Keyboard Ergonomics:**
  - Minimum `44px` height/width (`min-height: 44px; min-width: 44px`) on all mobile tap targets (buttons, nav links, tabs, toggles, accordion triggers, form fields).
  - Clear `:focus-visible` outline ring on every interactive control using `--focus-ring` tokens. Never suppress focus outlines.

---

## 4. Hot-Swap Rule (Antigravity <-> Codex Shared Folder)

Both **Google Antigravity** and **OpenAI Codex** work in this repository (`C:\Users\lenovo\Desktop\dhruv-portfolio`).

1. **Before Starting:** Read `AGENTS.md`, `PROGRESS.md`, `DESIGN.md`, and `CONTENT_INFO.md` to confirm current phase, completed tasks, and locked decisions.
2. **After Finishing Any Task:** Immediately update `PROGRESS.md` (check off completed items, record modified files, and note exact next actions or open user choices) so the other tool can resume seamlessly without re-discovering state.
3. **Never Guess Unmade Decisions:** If a user choice is pending (e.g., choosing Hero Option A, B, or C from `mockup-options.html`), record it clearly in `PROGRESS.md` rather than proceeding silently on assumptions.

---

## 5. Phase 3 Motion Rule (For Later — Do Not Implement Yet)

When Phase 3 begins, all motion must follow these non-negotiable safety rules:

- **Single Master Switch:** One global `MOTION ON / OFF` toggle controls all animations across the site (`data-motion="on|off"` on `<html>`, persisted safely in `localStorage`).
- **Auto-OFF on Touchscreens & Reduced Motion:** Automatically default motion to `OFF` on mobile/touchscreens (`(pointer: coarse)`) and whenever `(prefers-reduced-motion: reduce)` matches.
- **Full Cleanup via `gsap.matchMedia()`:** Wrap all GSAP timelines and ScrollTriggers inside `gsap.matchMedia()`. On toggle OFF, breakpoint change, or teardown, call `.revert()` completely so zero elements ever remain stuck at `opacity: 0`, off-screen `transform`, or `filter: blur(...)`.

---

## 6. Content & Truthfulness Rule

- Prototype items (`SuryaGrid` and `Live Solar Owner Dashboard`) must always remain clearly labeled **"Technical Prototypes"**, placed last in the showcase flow, and toggleable via a single `show_prototypes` switch in `site_config.json`.
- Never invent third-party client names, stock avatars, fake testimonials, or unverified metrics.

---

## Never Repeat These Bugs (Mitchell Hashimoto Log)

- **SVG `hidden` property vs HTML attribute:** `SVGElement` does NOT inherit `HTMLElement.prototype.hidden`. Setting `svgEl.hidden = true` creates a plain JS property without adding the `hidden` attribute, so `[hidden] { display: none !important; }` never applies and the SVG stays visible. Always use `el.setAttribute("hidden", "")` and `el.removeAttribute("hidden")` when toggling visibility on `<svg>` elements.
- **Canvas `ResizeObserver` feedback loop:** Setting `canvas.height = rect.height * dpr` while `<canvas>` is in normal document flow inside an `aspect-ratio` flex item alters its intrinsic height, re-triggering `ResizeObserver` until canvas allocation fails. Always position `<canvas>` with `position: absolute; inset: 0; width: 100%; height: 100%;` inside a `position: relative; aspect-ratio: ...; flex-shrink: 0;` wrapper and guard `resize()` against unchanged integer pixel dimensions.
