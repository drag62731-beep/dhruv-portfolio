# PROGRESS.md — Build Roadmap & Hot-Swap Status

**Active Workspace:** `C:\Users\lenovo\Desktop\dhruv-portfolio`  
**Stack:** Plain HTML, CSS, Vanilla JS (Static Layout First)  
**Last Updated:** 2026-12-14
**Current Phase:** Phase 3 in progress — Motion, PNG fallback, Pass 1 rolling text, and Pass 2 Group A/B controls implemented; live browser visual QA is still pending

---

## Phase 1: Foundation, Design Tokens & Static Component Showcase
- [x] Create folder structure (`assets/`, `references/`, `js/`, `api/`)
- [x] Write `AGENTS.md` (L1 rules, Hot-Swap rule, Phase 3 Motion rule, Bug log section)
- [x] Write `PROGRESS.md` (Phase 1–5 checklist)
- [x] Write `CONTENT_INFO.md` (Dhruv brand identity, core partner USP, F1 analogy, 3-step process, 4-point diagnostic, prototype positioning)
- [x] Write `DESIGN.md` (4 PM Golden Sunlight + Black Pearl palette, Newsreader + Plus Jakarta Sans, `# What NOT to copy` bias shield, Slop Ban List)
- [x] Write `site_config.json` (`brand_name`, `tagline`, `whatsapp_number`, `whatsapp_display`, `email`, `show_prototypes`)
- [x] Write `projects.json` (Project 1: SuryaGrid 15/15 AI Lead Qualifier, Project 2: Live Solar Owner Dashboard)
- [x] Write `tokens.css` (All 4 token groups: Colors, Typography Scale, Spacing & Concentric Radii, Elevation & Motion)
- [x] Build `design-system.html` & `design-system.css` (All 4 token groups + all 10 UI components, zero hardcoded `#hex`, 44px tap targets)
- [x] Build `mockup-options.html` & `mockup-options.css` (Option A Editorial Split, Option B Centered Monumental, Option C Asymmetric Studio with Black Pearl frame)
- [x] Verify zero hardcoded `#hex` outside `tokens.css`, static-only layout, and 375px zero horizontal overflow

## Phase 2: Main Portfolio Assembly (Static Layout First)
- [x] Lock Hero layout direction (Option C asymmetric split + Option A italic amber accent + Option B 3-column promise strip)
- [x] Update `CONTENT_INFO.md`, `site_config.json`, `projects.json` (Brand "Dhruv" only, long-term partner USP, `+91 9166 124 064`, zero em-dashes)
- [x] Add SVG favicon (`assets/favicon.svg`) and Open Graph meta tags in `index.html`
- [x] Build `index.html` and `styles.css` with all 7 static sections, zero hardcoded `#hex`, zero `<hr>`, and zero em-dashes
- [x] Implement `js/main.js` strictly for static DOM interactions: mobile slide-out drawer (`=` to `X`), `#about` 3-tab dot-stage switcher (`Build`/`Train`/`Grow`), `#process` 3-card focus showcase (`Prev`/`Next` + side-card click, blurred sides on desktop, unblurred stacked on mobile), dynamic `site_config.json` + `projects.json` rendering with 1-switch `show_prototypes` toggle, accessible Project Detail `<dialog>` modal, diagnostic `#contact` validation + WhatsApp prefill confirmation, and desktop-only footer `MOTION OFF` button reservation
- [x] Verify `@gessobuild/anti-slop check index.html` and `@gessobuild/anti-slop check styles.css` both pass with 0 slop (exit 0)
- [x] Verify desktop (`1440px`) and mobile (`375px`) zero overflow, `>= 44px` tap targets, and all interactive controls in headless Chrome

## Phase 3: Master Motion Switch & 2D/3D Dot-Structure Stage
- [x] Move master `MOTION ON / OFF` pill toggle outside footer flow to fixed bottom-right corner (`right: 24px; bottom: 24px; z-index: 900` on `>= 768px` fine-pointer screens, hidden below that) with `localStorage` persistence, OFF by default at `768–1023px`, and auto-OFF on touchscreens / reduced motion
- [x] Replace Stage 1 (`#hero-dot-stage`) with a transparent Three.js Black Pearl hero (`js/ship-hero.js`): auto-centered and framed local GLB, token-based warm lighting, restrained parchment haze, motion-toggle-aware ocean sway and camera parallax, visibility/resize pausing, and transparent PNG fallback on unsupported devices or load errors
- [x] Refine Stage 1 for directional late-afternoon lighting and unified `768px` gating: Three.js/GLB load only with a fine pointer and WebGL, the motion toggle follows the same published capability state, and resize/pointer-query changes switch cleanly between live canvas and fallback
- [x] Replace the Stage 1 SVG fallback with transparent `assets/ship-fallback.png` (500×417, 188,488 bytes); remove the temporary export helper and show the `3D SHIP PREVIEW` pill on fallback devices
- [x] Rewrite Stage 2 (`#disciplines-dot-stage`) in `js/particles.js`: `~2,800` micro-dots (`0.8-1.4px`) 3D math surface fields (`Build` undulating wave grid, `Train` radial ripple bowl, `Grow` breathing 3D spherical constellation) with Gaussian cursor ripple + matching geometric 2D fallback SVGs (nested squares, concentric circles, overlapping orbital ellipses); live fields are gated by shared `768px+` fine-pointer/WebGL eligibility and `MOTION ON`
- [x] Add GSAP + ScrollTrigger hero/section reveals inside `gsap.matchMedia()` and a managed `gsap.context()`; revert the context on `MOTION OFF`, reduced motion, and breakpoint exit, and reinitialize when eligible motion returns
- [x] Add fine-pointer desktop button groups, idempotent per-letter vertical slot-machine rolls for the specified labels, the low-CPU amber cursor follower, mobile active feedback, and the staggered mobile drawer transition; hover/cursor motion is gated by pointer, breakpoint, reduced-motion, and master-switch state
- [x] Pass 2 Group A/B controls: 16px/12px amber bars and synchronized content shifts for Group A; dual-arrow masked conveyor swaps for Let's talk, Prev, Next, and generated View Architecture; How We Work keeps its rolling label and subtle arrow nudge
- [x] Add the responsive 2D discipline-stage footer label, reduced-motion-gated mobile press feedback, and once-only zero-blur mobile IntersectionObserver reveals with ineligible-state cleanup
- [ ] Complete live visual QA at 1440×900 and 375×812; the local preview is available at `localhost:8000`, but computer-use window recovery failed after external input

## Phase 4: Workflow Fit Check API & Contact Routing
- [ ] Build `api/` handler (or static-friendly webhook/WhatsApp prefill + email dispatch) for the Diagnostic Contact Form
- [ ] Add server-side validation, spam guard, and live submission feedback

## Phase 5: Final QA, Performance & Launch
- [ ] Audit typography loading (`display=swap`), Open Graph previews, and asset optimization
- [ ] Run final `375px` / `768px` / `1440px` responsive & zero-slop review
- [ ] Deploy and confirm live links (`WhatsApp +91 9166 124 064`, `bha201542@gmail.com`)

---

## Hot-Swap Handoff Notes
- **Current implementation:** Stage 1 uses the local GLB on eligible fine-pointer desktop and the transparent PNG at narrow/coarse/unsupported states. Stage 2 keeps its existing three 3D particle disciplines and 2D SVG fallbacks. `tokens.css`, page grids, and copy remain unchanged.
- **Motion lifecycle:** `js/main.js` gates GSAP reveals and the custom cursor through the shared `data-motion` switch, fine pointer, `768px` breakpoint, and reduced-motion query. Scroll reveals live inside `gsap.matchMedia()` and `gsap.context()`; OFF and ineligible states call `ctx.revert()`. GSAP 3.15 and ScrollTrigger 3.15 load from jsDelivr without a build pipeline.
- **Button/accessibility details:** Motion controls get visual text and arrow spans at bootstrap with `aria-label` on each control and `aria-hidden` on decorative spans/clones. The Pass 1 roll engine splits only marked text labels into masked original/clone glyphs, preserves spaces, and is idempotent across motion toggles. Generated `View Architecture` buttons receive the dual-arrow Group B structure after prototype rendering. Existing `aria-pressed` state on Build/Train/Grow remains intact.
- **Pass 2 Group A/B details:** Group A uses a hidden-at-rest amber strip (16px for dark CTAs, 12px for discipline tabs) and shifts `.btn-inner` by 8px with a 240ms transition and 90ms enter delay. Group B buttons render two physical arrow spans around the rolling label and use 330ms transforms/opacity; `MOTION OFF` and reduced motion remove the transitions. `How We Work` keeps its rolling label and a small single-arrow nudge.
- **Pass 2 verification (2026-12-14):** `node --check js/main.js` passed; `styles.css` has no `#hex` matches; `git diff --check` passed. `prepareMotionControls()` emits the two-arrow track for the navbar CTA, Prev, Next, and the generated View Architecture button before rolling labels initialize.
- **Micro-polish (2026-12-14):** In `styles.css`, the Build / Train / Grow Group A hover animation is now limited to the tab with `aria-pressed="true"`; inactive tabs keep the bar, inner shift, arrow nudge, and letter roll at rest and show only a subtle border darken. Prev, Next, and View Architecture move their labels by 22px on hover/focus, while Let's talk retains 18px. The arrow track reserves the outgoing arrow plus its `--space-2` gap, so the 22px label shift leaves an even 8px gap to the incoming arrow and keeps the label within the track. Source check found no `#hex` values in `styles.css`; `git diff --check` passed. Live browser inspection remains pending because the previously attempted local preview was blocked by browser URL policy and sandbox server binding.
- **Files modified in the motion/PNG pass:** `index.html`, `styles.css`, `js/main.js`, `js/ship-hero.js`, `assets/ship-fallback.png`, and this file. Pass 1 and Pass 2 button work touched `index.html`, `styles.css`, `js/main.js`, and `PROGRESS.md`; `js/ship-hero.js`, `js/particles.js`, and `tokens.css` were not changed for either button pass.
- **Checks completed:** `node --check` passes for `js/main.js`, `js/ship-hero.js`, and `js/particles.js`; `styles.css` contains no `#hex` values. The fallback PNG is 500×417, alpha-transparent, and 188,488 bytes. Live visual checks are blocked for this pass: browser policy rejected `file://` navigation and the workspace sandbox denied binding the local preview server.
- **Next action:** Complete live visual QA at `375×812` and `1440×900`; inspect stage labels, tap feedback, one-time scroll reveals, overflow, and unchanged desktop interactions.
- **Mobile polish (2026-12-14):** Files changed: `index.html`, `styles.css`, `js/main.js`, and `PROGRESS.md`. The HTML/CSS responsive footer labels match the existing 2D/3D capability badge. CSS adds token-based amber press feedback at `scale(0.97)`, reduced-motion gating, mobile tap-highlight suppression, and zero-blur reveal states. JavaScript adds a threshold-0.12 `IntersectionObserver`, unobserves on first reveal, tracks once-per-load reveals, and clears observer/classes on ineligible state changes. `js/particles.js` and `tokens.css` were not changed.
- **Mobile motion behavior (2026-12-14):** Per user direction, the two lightweight mobile effects run whenever reduced motion is not requested, independent of `data-motion`. The master state remains forced OFF on phones and the toggle remains hidden. Existing drawer transitions are now master-gated too, leaving the tap press and scroll reveal as the only automatic mobile effects; Stage 1/2 3D, GSAP, and cursor motion stay disabled by their existing eligibility gates.
- **Mobile polish checks (2026-12-14):** `node --check js/main.js` passed; `styles.css` has no hardcoded `#hex`; `git diff --check` passed. The existing local Chrome preview was open at `localhost:8000`, but the computer-use helper reported external input and its one recovery attempt failed, so visual checks at `375×812` and `1440×900` remain pending.
