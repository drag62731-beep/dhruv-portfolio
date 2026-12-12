# PROGRESS.md — Build Roadmap & Hot-Swap Status

**Active Workspace:** `C:\Users\lenovo\Desktop\dhruv-portfolio`  
**Stack:** Plain HTML, CSS, Vanilla JS (Static Layout First)  
**Last Updated:** 2026-12-12  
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
- [ ] Implement `MOTION ON / OFF` master switch (`js/motion.js`) with auto-OFF for `(pointer: coarse)` and `(prefers-reduced-motion: reduce)`
- [ ] Implement interactive 2D/3D dot-particle visuals inside `#hero-dot-stage` and `#disciplines-dot-stage`
- [ ] Add `gsap.matchMedia()` + Lenis animations with full `.revert()` cleanup (no stuck blur or opacity)

## Phase 4: Workflow Fit Check API & Contact Routing
- [ ] Build `api/` handler (or static-friendly webhook/WhatsApp prefill + email dispatch) for the Diagnostic Contact Form
- [ ] Add server-side validation, spam guard, and live submission feedback

## Phase 5: Final QA, Performance & Launch
- [ ] Audit typography loading (`display=swap`), Open Graph previews, and asset optimization
- [ ] Run final `375px` / `768px` / `1440px` responsive & zero-slop review
- [ ] Deploy and confirm live links (`WhatsApp +91 9166 124 064`, `bha201542@gmail.com`)

---

## Hot-Swap Handoff Notes
- **Phase 2 Complete:** Full static `index.html`, `styles.css`, and `js/main.js` are verified with `@gessobuild/anti-slop` (0 slop) and headless Chrome (`375px` and `1440px`, 0 overflow, all interactive flows tested).
- **Next step:** Begin Phase 3 (`MOTION ON / OFF` switch + GSAP `gsap.matchMedia()` + reserved dot-stage interactive visuals) when requested.
