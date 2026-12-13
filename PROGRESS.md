# PROGRESS.md — Build Roadmap & Hot-Swap Status

**Active Workspace:** `C:\Users\lenovo\Desktop\dhruv-portfolio`  
**Stack:** Plain HTML, CSS, Vanilla JS (Static Layout First)  
**Last Updated:** 2026-12-13
**Current Phase:** Phase 2 Complete — Full Static Single-Page Website Built & Audited (0 Slop)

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
- [x] Replace Stage 1 (`#hero-dot-stage`) with a transparent Three.js Black Pearl hero (`js/ship-hero.js`): auto-centered and framed local GLB, token-based warm lighting, restrained parchment haze, motion-toggle-aware ocean sway and camera parallax, visibility/resize pausing, and static SVG fallback on unsupported devices or load errors
- [x] Refine Stage 1 for directional late-afternoon lighting and unified `768px` gating: Three.js/GLB load only with a fine pointer and WebGL, the motion toggle follows the same published capability state, and resize/pointer-query changes switch cleanly between live canvas and fallback
- [ ] Replace the Stage 1 SVG fallback with `assets/ship-fallback.png` (transparent render, under `200 KB`); the requested PNG has not been produced, so the working SVG fallback remains in use
- [x] Rewrite Stage 2 (`#disciplines-dot-stage`) in `js/particles.js`: `~2,800` micro-dots (`0.8-1.4px`) 3D math surface fields (`Build` undulating wave grid, `Train` radial ripple bowl, `Grow` breathing 3D spherical constellation) with Gaussian cursor ripple + matching geometric 2D fallback SVGs (nested squares, concentric circles, overlapping orbital ellipses)
- [ ] Add GSAP (`gsap.matchMedia()` + `.revert()` cleanup) & Lenis scroll motion if requested

## Phase 4: Workflow Fit Check API & Contact Routing
- [ ] Build `api/` handler (or static-friendly webhook/WhatsApp prefill + email dispatch) for the Diagnostic Contact Form
- [ ] Add server-side validation, spam guard, and live submission feedback

## Phase 5: Final QA, Performance & Launch
- [ ] Audit typography loading (`display=swap`), Open Graph previews, and asset optimization
- [ ] Run final `375px` / `768px` / `1440px` responsive & zero-slop review
- [ ] Deploy and confirm live links (`WhatsApp +91 9166 124 064`, `bha201542@gmail.com`)

---

## Hot-Swap Handoff Notes
- **Phase 3 on `feat/motion`:** Stage 1 now renders `assets/models/the_black_pearl.glb` in a transparent Three.js scene with a token-based warm rim light, a static SVG fallback, and motion/visibility/resize controls in `js/ship-hero.js`. Stage 2 remains the 3,000-dot 3D mathematical fields (`Build` wave grid, `Train` ripple bowl, `Grow` spherical cloud) in `js/particles.js`.
- **Modified for Stage 1:** `index.html`, `styles.css`, `js/particles.js`, `js/ship-hero.js`, `CREDITS.md`, and this handoff file.
- **Stage 1 breakpoint follow-up (2026-12-13):** `js/ship-hero.js` publishes WebGL/device eligibility on `<html>`, aborts an in-flight GLB fetch when viewport/pointer eligibility is lost, and reacts to both `matchMedia` changes and `resize`. `js/main.js` uses the same eligibility for toggle visibility/state and listens for device, breakpoint, reduced-motion, and resize changes. CSS shows the toggle only at `>=768px` with a fine pointer and supported WebGL. With no saved preference, it is `OFF` at `768–1023px` and `ON` at `>=1024px`; reduced motion forces `OFF`. Pointer tracking is disabled under reduced motion. Stage 2 (`js/particles.js`) and `tokens.css` were not changed for this follow-up.
- **Runtime verification (2026-12-13, Chromium fine-pointer environment):** At `375x812`, `innerWidth=375`, fine=`true`, coarse=`false`, WebGL=`true`, model=`skipped`, toggle display=`none`, state=`OFF`, `clientWidth=scrollWidth=360`; the page asset inventory contained no Three.js module or GLB. At `768x900`, values were `768`, `true`, `false`, `true`, `loaded`, `flex`, `OFF`; the canvas was visible, fallback hidden, and clicking changed motion to `ON`. At `820x900`, values were `820`, `true`, `false`, `true`, `loaded`, `flex`, `OFF`; clicking changed motion to `ON`. At `1440x900`, values were `1440`, `true`, `false`, `true`, `loaded`, `flex`, `ON` with `prefers-reduced-motion=false`. Each larger viewport loaded Three.js and the GLB. A live resize from `767px` to `768px` returned from static fallback/hidden toggle/OFF to live model/visible toggle. The browser test surface did not offer coarse-pointer emulation; reported pointer values are the actual fine-pointer environment values. All checked widths had `scrollWidth === clientWidth` (no horizontal overflow). `node --check` passes for both changed JavaScript files, and `styles.css` contains no hardcoded `#hex` values.
- **Open fallback item:** The browser API could not save an element screenshot to a path with `omitBackground`, and Playwright/PNG optimization packages were not available locally. Attempts to install them in a temporary directory stalled under network restrictions. No `assets/ship-fallback.png` was created; the working static SVG remains in place and the PNG checkbox stays open. Exact next action: use Playwright `page.addStyleTag()` to temporarily make `html`, `body`, `.hero-ship-stage`, and `.hero-ship-stage .dot-stage-well` transparent, then run `await page.locator("#hero-particle-canvas").screenshot({ path: "assets/ship-fallback.png", omitBackground: true })`; optimize below `200 KB`, replace the SVG with the requested `<img>`, then recheck the phone view and network list.
- **Modified for this follow-up:** `js/ship-hero.js`, `js/main.js`, `styles.css`, and this handoff file. `index.html` and all Stage 2 files were left unchanged because the PNG was not available to reference safely.
- **Next step:** Complete the transparent PNG fallback item before considering this Stage 1 refinement fully done. Add GSAP (`gsap.matchMedia()` + `.revert()` cleanup) and Lenis scroll motion only if requested, or proceed to Phase 4.
