/* ==========================================================================
   js/main.js: Portfolio Interactions and Motion Lifecycle
   Stage 1 and Stage 2 canvases remain in their dedicated scripts.
   ========================================================================== */

(function () {
  "use strict";

  var FALLBACK_CONFIG = {
    brand_name: "Dhruv",
    tagline:
      "Big companies build one automation and walk away. I stay as your long-term partner: building custom websites and verified AI harnesses around your real workflow, training your team, and helping your business grow with your own data.",
    whatsapp_number: "919166124064",
    whatsapp_display: "+91 9166 124 064",
    email: "bha201542@gmail.com",
    show_prototypes: true
  };

  var FALLBACK_PROJECTS = [
    {
      id: "suryagrid-lead-qualifier",
      index: "01",
      category: "Technical Prototype",
      title: "SuryaGrid: 15/15 Verified AI Lead Qualifier Harness",
      short_title: "SuryaGrid AI Lead Qualifier",
      status: "15 / 15 Verified",
      status_tone: "success",
      summary:
        "A deterministic AI lead qualification harness that validates raw inquiry text, checks roof and bill readiness, enforces strict JSON output schemas, and routes qualified leads with zero silent failures.",
      workflow_problem:
        "Inbound solar inquiries arrive messy across WhatsApp and web forms: missing city, unparsed electricity bills, and inconsistent follow-up notes.",
      harness_solution:
        "Wrapped the model inside deterministic pre-checks, strict schema validation, fallback routing for incomplete leads, and a 15-case evaluation suite.",
      metrics: [
        { label: "Eval Suite", value: "15 / 15" },
        { label: "Schema Integrity", value: "100%" },
        { label: "Classification", value: "Prototype" }
      ],
      tech_pills: [
        "Deterministic Guards",
        "Schema Validation",
        "15-Case Eval Harness",
        "Human Handoff"
      ],
      is_prototype: true
    },
    {
      id: "live-solar-owner-dashboard",
      index: "02",
      category: "Technical Prototype",
      title: "Live Solar Owner Dashboard: 0 Slop Audited",
      short_title: "Live Solar Owner Dashboard",
      status: "0 Slop Audited",
      status_tone: "info",
      summary:
        "A plain-stack operational dashboard for solar business owners to monitor qualified leads, daily pipeline status, and follow-up bottlenecks in one calm, tabular view.",
      workflow_problem:
        "Owners waste morning hours digging through chat threads and messy spreadsheets just to see which site surveys and quotes are actually moving.",
      harness_solution:
        "Built an editorial-grade interface in plain HTML, CSS, and vanilla JS with tabular numeric alignment, strict 375px mobile fit, and clean status filters.",
      metrics: [
        { label: "Slop Audit", value: "0 Issues" },
        { label: "Mobile Floor", value: "375 px" },
        { label: "Classification", value: "Prototype" }
      ],
      tech_pills: [
        "Plain HTML/CSS/JS",
        "Tabular Telemetry",
        "Tokenized UI",
        "375px Verified"
      ],
      is_prototype: true
    }
  ];

  function setElHidden(el, hide) {
    if (!el) return;
    if (hide) {
      el.setAttribute("hidden", "");
    } else {
      el.removeAttribute("hidden");
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function gmailComposeUrl(email, subject, body) {
    return (
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(email) +
      "&su=" +
      encodeURIComponent(subject || "Workflow review inquiry") +
      "&body=" +
      encodeURIComponent(body || "Hi Dhruv,\n\n")
    );
  }

  function setGmailLink(link, email, subject, body) {
    if (!link) return;
    link.setAttribute("href", gmailComposeUrl(email, subject, body));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }

  function sanitizeDash(text) {
    return String(text || "").replace(/\u2014/g, ": ");
  }

  var motionContext = null;
  var motionMedia = null;
  var motionRevealStarted = new WeakSet();
  var mobileRevealObserver = null;
  var mobileRevealSeen = new WeakSet();
  var cursorNode = null;
  var cursorEnabled = false;
  var cursorFrame = 0;
  var cursorLastFrame = 0;
  var cursorX = 0;
  var cursorY = 0;
  var cursorTargetX = 0;
  var cursorTargetY = 0;

  function createLabelSpan(label, className) {
    var wrapper = document.createElement("span");
    wrapper.className = className + " motion-text-label";
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.textContent = label;
    return wrapper;
  }

  function createMotionArrow(arrow, className) {
    var arrowVisual = document.createElement("span");
    arrowVisual.className = className;
    if (arrow === "↗") arrowVisual.classList.add("motion-arrow--up-right");
    arrowVisual.setAttribute("aria-hidden", "true");
    arrowVisual.textContent = arrow;
    return arrowVisual;
  }

  function prepareMotionControls() {
    document.querySelectorAll('[data-motion-group~="a"]').forEach(function (element) {
      var label = element.getAttribute("data-motion-label") || element.textContent.trim();
      var arrow = element.getAttribute("data-motion-arrow") || "↗";
      var inner = document.createElement("span");
      inner.className = "btn-inner";
      if (!element.hasAttribute("aria-label")) element.setAttribute("aria-label", label);
      inner.append(
        createLabelSpan(label, "motion-a-label"),
        createMotionArrow(arrow, "motion-arrow")
      );
      element.replaceChildren(inner);
    });

    document.querySelectorAll('[data-motion-group~="b"]:not(.btn-ghost)').forEach(function (element) {
      var label = element.getAttribute("data-motion-label") || element.textContent.trim();
      var arrow = element.getAttribute("data-motion-arrow") || "→";
      var leading = element.getAttribute("data-motion-arrow-position") === "leading" || arrow === "←";
      var track = document.createElement("span");
      var labelVisual = createLabelSpan(label, "swap-label motion-b-label");
      var incomingArrow = createMotionArrow(arrow, "swap-arrow swap-arrow--in");
      var outgoingArrow = createMotionArrow(arrow, "swap-arrow swap-arrow--out");
      track.className = "arrow-swap-track" + (leading ? " arrow-swap-track--left" : "");
      if (!element.hasAttribute("aria-label")) element.setAttribute("aria-label", label);
      if (leading) track.append(outgoingArrow, labelVisual, incomingArrow);
      else track.append(incomingArrow, labelVisual, outgoingArrow);
      element.replaceChildren(track);
    });

    document.querySelectorAll('[data-motion-group~="b"].btn-ghost').forEach(function (element) {
      var label = element.getAttribute("data-motion-label") || element.textContent.trim();
      var arrow = element.getAttribute("data-motion-arrow") || "↓";
      if (!element.hasAttribute("aria-label")) element.setAttribute("aria-label", label);
      element.replaceChildren(
        createLabelSpan(label, "motion-b-label"),
        createMotionArrow(arrow, "motion-arrow")
      );
    });

    document.querySelectorAll('[data-motion-group~="c"]:not([data-motion-group~="b"])').forEach(function (element) {
      var label = element.getAttribute("data-motion-label") || element.textContent.trim();
      if (!element.hasAttribute("aria-label")) element.setAttribute("aria-label", label);
      element.replaceChildren(createLabelSpan(label, "motion-roll-label"));
    });
  }

  function initRollingText() {
    document.querySelectorAll("[data-roll-text]").forEach(function (element) {
      if (element.getAttribute("data-roll-initialized") === "true") return;

      var label = element.querySelector(".motion-text-label");
      if (!label) return;

      var originalText = label.textContent;
      element.setAttribute("aria-label", originalText.trim());
      label.setAttribute("aria-hidden", "true");

      var characters = Array.from(originalText);
      var total = characters.length;
      label.replaceChildren();

      characters.forEach(function (character, index) {
        if (character === " ") {
          var space = document.createElement("span");
          space.className = "roll-space";
          space.setAttribute("aria-hidden", "true");
          space.textContent = "\u00a0";
          label.appendChild(space);
          return;
        }

        var charMask = document.createElement("span");
        charMask.className = "roll-char";
        charMask.setAttribute("aria-hidden", "true");

        var stack = document.createElement("span");
        stack.className = "roll-stack";
        stack.setAttribute("aria-hidden", "true");
        stack.style.setProperty("--i", String(index));
        stack.style.setProperty("--ri", String(total - 1 - index));

        var glyph = document.createElement("span");
        glyph.className = "roll-glyph";
        glyph.setAttribute("aria-hidden", "true");
        glyph.textContent = character;

        var clone = document.createElement("span");
        clone.className = "roll-glyph roll-glyph--clone";
        clone.setAttribute("aria-hidden", "true");
        clone.textContent = character;

        stack.append(glyph, clone);
        charMask.appendChild(stack);
        label.appendChild(charMask);
      });

      element.setAttribute("data-roll-initialized", "true");
    });
  }

  function motionCanRun() {
    return (
      document.documentElement.getAttribute("data-motion") === "on" &&
      window.matchMedia("(min-width: 768px)").matches &&
      window.matchMedia("(any-pointer: fine)").matches
    );
  }

  function installScrollMotion() {
    if (!window.gsap || !window.ScrollTrigger || motionMedia) return;

    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    motionMedia = gsap.matchMedia();
    motionMedia.add(
      "(min-width: 768px) and (any-pointer: fine)",
      function () {
        if (!motionCanRun()) return;

        motionContext = gsap.context(function () {
          var heroWords = document.querySelectorAll("#hero-heading .hero-word");
          var pendingHeroWords = Array.from(heroWords).filter(function (word) {
            return !motionRevealStarted.has(word);
          });
          if (pendingHeroWords.length) {
            gsap.fromTo(
              pendingHeroWords,
              { opacity: 0, y: 14, filter: "blur(5px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.65,
                stagger: 0.04,
                ease: "power3.out",
                onStart: function () {
                  pendingHeroWords.forEach(function (word) {
                    motionRevealStarted.add(word);
                  });
                },
                clearProps: "filter,transform,opacity"
              }
            );
          }

          var sectionRules = [
            { id: "about", cards: "article, .analogy-callout, .disciplines-panel" },
            { id: "process", cards: "article, .process-detail-box" },
            { id: "fit", cards: "article, .fit-card" },
            { id: "work", cards: "#prototypes-grid > *" },
            { id: "contact", cards: ".contact-form-card" }
          ];

          sectionRules.forEach(function (rule) {
            var section = document.getElementById(rule.id);
            if (!section) return;

            section.querySelectorAll(".section-title").forEach(function (heading) {
              if (motionRevealStarted.has(heading)) return;
              gsap.fromTo(
                heading,
                { opacity: 0, y: 18, filter: "blur(6px)" },
                {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: 0.75,
                  ease: "power3.out",
                  onStart: function () {
                    motionRevealStarted.add(heading);
                  },
                  clearProps: "filter,transform,opacity",
                  scrollTrigger: { trigger: heading, start: "top 84%", once: true }
                }
              );
            });

            var cards = Array.from(section.querySelectorAll(rule.cards)).filter(function (card) {
              return !motionRevealStarted.has(card);
            });
            if (rule.id === "process") {
              var processCards = cards.filter(function (card) {
                return card.classList.contains("process-card");
              });
              var processDetails = cards.filter(function (card) {
                return !card.classList.contains("process-card");
              });

              if (processCards.length) {
                gsap.fromTo(
                  processCards,
                  { y: 16 },
                  {
                    y: 0,
                    duration: 0.75,
                    stagger: 0.08,
                    ease: "power3.out",
                    onStart: function () {
                      processCards.forEach(function (card) {
                        motionRevealStarted.add(card);
                      });
                    },
                    clearProps: "transform",
                    scrollTrigger: { trigger: section, start: "top 84%", once: true }
                  }
                );
              }

              if (processDetails.length) {
                gsap.fromTo(
                  processDetails,
                  { opacity: 0, y: 16 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.75,
                    ease: "power3.out",
                    onStart: function () {
                      processDetails.forEach(function (card) {
                        motionRevealStarted.add(card);
                      });
                    },
                    clearProps: "transform,opacity",
                    scrollTrigger: { trigger: section, start: "top 84%", once: true }
                  }
                );
              }
              return;
            }

            if (cards.length) {
              gsap.fromTo(
                cards,
                { opacity: 0, y: 16 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.75,
                  stagger: 0.08,
                  ease: "power3.out",
                  onStart: function () {
                    cards.forEach(function (card) {
                      motionRevealStarted.add(card);
                    });
                  },
                  clearProps: "filter,transform,opacity",
                  scrollTrigger: { trigger: section, start: "top 84%", once: true }
                }
              );
            }
          });
        }, document);

        window.ScrollTrigger.refresh();
        return function () {
          if (motionContext) {
            motionContext.revert();
            motionContext = null;
          }
        };
      }
    );
  }

  function createCursor() {
    if (cursorNode) return;
    cursorNode = document.createElement("span");
    cursorNode.className = "amber-cursor";
    cursorNode.setAttribute("aria-hidden", "true");
    var dot = document.createElement("span");
    dot.className = "amber-cursor-dot";
    cursorNode.appendChild(dot);
    document.body.appendChild(cursorNode);
  }

  function cursorInteractiveTarget(target) {
    if (!(target instanceof Element)) return null;
    return target.closest("a, button, [role='button'], input, select, textarea");
  }

  function hideCursor() {
    if (cursorNode) {
      cursorNode.classList.remove("is-visible");
      cursorNode.removeAttribute("data-hover");
    }
  }

  function onCursorPointerMove(event) {
    cursorTargetX = event.clientX;
    cursorTargetY = event.clientY;
    if (cursorNode) {
      var firstVisibleMove = !cursorNode.classList.contains("is-visible");
      cursorNode.classList.add("is-visible");
      if (cursorInteractiveTarget(event.target)) cursorNode.setAttribute("data-hover", "true");
      else cursorNode.removeAttribute("data-hover");
      if (firstVisibleMove) {
        cursorX = cursorTargetX;
        cursorY = cursorTargetY;
        cursorNode.style.transform = "translate3d(" + cursorX + "px, " + cursorY + "px, 0)";
      }
      if (!cursorFrame) {
        cursorFrame = window.requestAnimationFrame(updateCursorPosition);
      }
    }
  }

  function updateCursorPosition(now) {
    cursorFrame = 0;
    if (!cursorEnabled || !cursorNode) return;
    var elapsed = cursorLastFrame ? Math.min(0.05, (now - cursorLastFrame) / 1000) : 1 / 60;
    cursorLastFrame = now;
    var ease = 1 - Math.exp(-22 * elapsed);
    cursorX += (cursorTargetX - cursorX) * ease;
    cursorY += (cursorTargetY - cursorY) * ease;
    cursorNode.style.transform = "translate3d(" + cursorX + "px, " + cursorY + "px, 0)";

    var dx = cursorTargetX - cursorX;
    var dy = cursorTargetY - cursorY;
    if (dx * dx + dy * dy < 0.04) {
      cursorX = cursorTargetX;
      cursorY = cursorTargetY;
      cursorNode.style.transform = "translate3d(" + cursorX + "px, " + cursorY + "px, 0)";
      cursorLastFrame = 0;
      return;
    }
    cursorFrame = window.requestAnimationFrame(updateCursorPosition);
  }

  function stopCursor() {
    if (!cursorEnabled) return;
    cursorEnabled = false;
    document.removeEventListener("pointermove", onCursorPointerMove, true);
    document.removeEventListener("pointerleave", hideCursor, true);
    window.removeEventListener("blur", hideCursor);
    if (cursorFrame) window.cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
    cursorLastFrame = 0;
    hideCursor();
    document.documentElement.removeAttribute("data-custom-cursor");
  }

  function startCursor() {
    if (cursorEnabled || !motionCanRun()) return;
    createCursor();
    cursorEnabled = true;
    document.documentElement.setAttribute("data-custom-cursor", "true");
    document.addEventListener("pointermove", onCursorPointerMove, true);
    document.addEventListener("pointerleave", hideCursor, true);
    window.addEventListener("blur", hideCursor);
  }

  function syncMotionEffects() {
    if (motionCanRun()) {
      installScrollMotion();
      startCursor();
      return;
    }

    stopCursor();
    if (motionContext) {
      motionContext.revert();
      motionContext = null;
    }
    if (motionMedia) {
      motionMedia.revert();
      motionMedia = null;
    }
  }

  function clearMobileScrollReveals() {
    if (mobileRevealObserver) {
      mobileRevealObserver.disconnect();
      mobileRevealObserver = null;
    }

    document.querySelectorAll(".mobile-reveal").forEach(function (element) {
      element.classList.remove("mobile-reveal", "is-revealed");
    });
    document.documentElement.removeAttribute("data-mobile-reveals");
  }

  function syncMobileScrollReveals() {
    var mobileViewport =
      window.matchMedia("(max-width: 767px)").matches ||
      !window.matchMedia("(any-pointer: fine)").matches;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!mobileViewport || reducedMotion || !("IntersectionObserver" in window)) {
      clearMobileScrollReveals();
      return;
    }

    if (mobileRevealObserver) return;

    var targets = Array.from(
      document.querySelectorAll(
        ".section-title, .dot-stage-dark, .analogy-callout, .disciplines-panel, " +
          ".process-card, .fit-card, #prototypes-grid > .card, .contact-form-card"
      )
    );
    var pendingTargets = [];

    targets.forEach(function (element) {
      element.classList.add("mobile-reveal");
      if (mobileRevealSeen.has(element)) {
        element.classList.add("is-revealed");
      } else {
        pendingTargets.push(element);
      }
    });

    document.documentElement.setAttribute("data-mobile-reveals", "on");
    if (!pendingTargets.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        if (mobileRevealObserver !== observer) return;

        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          mobileRevealSeen.add(entry.target);
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });

        if (pendingTargets.every(function (element) {
          return mobileRevealSeen.has(element);
        })) {
          observer.disconnect();
          mobileRevealObserver = null;
        }
      },
      { threshold: 0.12 }
    );

    mobileRevealObserver = observer;
    pendingTargets.forEach(function (element) {
      observer.observe(element);
    });
  }

  async function loadJson(path, fallback) {
    try {
      var res = await fetch(path, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      return fallback;
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Slide-Out Navigation Drawer (= <-> X)
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    var toggleBtn = document.getElementById("mobile-menu-toggle");
    var closeBtn = document.getElementById("mobile-menu-close");
    var drawer = document.getElementById("mobile-drawer");
    var scrim = document.getElementById("mobile-drawer-scrim");
    var iconBars = document.getElementById("menu-icon-bars");
    var iconClose = document.getElementById("menu-icon-close");
    var closeTimer = 0;
    var drawerTransitionsEnabled = window.matchMedia("(prefers-reduced-motion: no-preference)");
    var desktopNavigationQuery = window.matchMedia("(min-width: 900px)");

    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = 0;
      }
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      setElHidden(iconBars, open);
      setElHidden(iconClose, !open);
      if (open) {
        document.documentElement.classList.add("drawer-scroll-locked");
        document.body.classList.add("drawer-scroll-locked");
        drawer.hidden = false;
        drawer.inert = false;
        drawer.removeAttribute("aria-hidden");
        window.requestAnimationFrame(function () {
          if (toggleBtn.getAttribute("aria-expanded") === "true") {
            drawer.classList.add("is-open");
          }
        });
        if (closeBtn) closeBtn.focus();
      } else {
        document.documentElement.classList.remove("drawer-scroll-locked");
        document.body.classList.remove("drawer-scroll-locked");
        drawer.classList.remove("is-open");
        drawer.inert = true;
        drawer.setAttribute("aria-hidden", "true");
        closeTimer = window.setTimeout(function () {
          if (toggleBtn.getAttribute("aria-expanded") === "false") {
            drawer.hidden = true;
          }
          closeTimer = 0;
        }, drawerTransitionsEnabled.matches ? 240 : 0);
      }
    }

    function closeWhenDesktopNavigationAppears() {
      if (
        !desktopNavigationQuery.matches ||
        toggleBtn.getAttribute("aria-expanded") !== "true"
      ) {
        return;
      }

      setOpen(false);
      var firstDesktopLink = document.querySelector(".site-header .nav-links .nav-link");
      if (firstDesktopLink) firstDesktopLink.focus({ preventScroll: true });
    }

    toggleBtn.addEventListener("click", function () {
      var isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setOpen(false);
        toggleBtn.focus();
      });
    }

    if (scrim) {
      scrim.addEventListener("click", function () {
        setOpen(false);
        toggleBtn.focus();
      });
    }

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    if (typeof desktopNavigationQuery.addEventListener === "function") {
      desktopNavigationQuery.addEventListener("change", closeWhenDesktopNavigationAppears);
    } else if (typeof desktopNavigationQuery.addListener === "function") {
      desktopNavigationQuery.addListener(closeWhenDesktopNavigationAppears);
    }
  }

  /* ------------------------------------------------------------------------
     2. About Section 3-Tab Dot Stage (Build / Train / Grow)
     ------------------------------------------------------------------------ */
  function initDisciplineTabs() {
    var tabs = document.querySelectorAll(".js-discipline-tab");
    var stageTag = document.getElementById("discipline-stage-tag");
    var stageFooter = document.getElementById("discipline-stage-footer");
    var growFallback = document.getElementById("discipline-grow-fallback");

    var meta = {
      build: {
        tag: "DISCIPLINE 01 · BUILD",
        footer: "Custom Web + Verified Harness"
      },
      train: {
        tag: "DISCIPLINE 02 · TRAIN",
        footer: "Staff Adoption + Zero Alienation"
      },
      grow: {
        tag: "DISCIPLINE 03 · GROW",
        footer: "Ops Logs + Revenue Leak Clarity"
      }
    };

    if (!tabs.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-discipline");
        var particlesActive =
          window.DhruvParticles && typeof window.DhruvParticles.isActive === "function"
            ? window.DhruvParticles.isActive()
            : false;

        tabs.forEach(function (btn) {
          var isSelected = btn === tab;
          btn.setAttribute("aria-pressed", String(isSelected));
          var btnKey = btn.getAttribute("data-discipline");
          var panel = document.getElementById("discipline-panel-" + btnKey);
          var svg = document.getElementById("discipline-svg-" + btnKey);
          if (panel) panel.hidden = !isSelected;
          if (svg) setElHidden(svg, particlesActive || !isSelected);
          if (btnKey === "grow" && growFallback) {
            var showGrowFallback = isSelected && !particlesActive;
            setElHidden(growFallback, !showGrowFallback);
            if (showGrowFallback && !growFallback.hasAttribute("src")) {
              var fallbackSrc = growFallback.getAttribute("data-src");
              if (fallbackSrc) growFallback.setAttribute("src", fallbackSrc);
            }
          }
        });

        if (window.DhruvParticles && typeof window.DhruvParticles.setDiscipline === "function") {
          window.DhruvParticles.setDiscipline(key);
        }

        if (meta[key]) {
          if (stageTag) stageTag.textContent = meta[key].tag;
          if (stageFooter) stageFooter.textContent = meta[key].footer;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. 3-Step Engagement Focus Showcase (#process)
     ------------------------------------------------------------------------ */
  function initProcessShowcase() {
    var cards = Array.from(document.querySelectorAll(".process-card"));
    var cardButtons = Array.from(document.querySelectorAll(".js-process-card"));
    var prevBtn = document.getElementById("process-prev");
    var nextBtn = document.getElementById("process-next");
    var counterEl = document.getElementById("process-step-counter");
    var eyebrowEl = document.getElementById("process-detail-eyebrow");
    var titleEl = document.getElementById("process-detail-title");
    var descEl = document.getElementById("process-detail-desc");
    var deliverableEl = document.getElementById("process-detail-deliverable");

    if (cards.length !== 3) return;

    var steps = [
      {
        counter: "01 / 03",
        eyebrow: "STEP 01 · BUILD & INTEGRATE",
        title: "Engineer the website and safety harness together.",
        desc:
          "We start by mapping how inquiries arrive and where errors happen, then ship a clean website and deterministic AI harness with strict validation and fallback rules.",
        deliverable: "Verified web storefront + deterministic AI harness"
      },
      {
        counter: "02 / 03",
        eyebrow: "STEP 02 · TRAIN & AUTOMATE",
        title: "Upskill your team while removing repetitive busywork.",
        desc:
          "Automation only lasts when staff embrace it. We train your team hands-on, eliminate repetitive sorting and status chasing, and keep humans firmly in control.",
        deliverable: "Team training playbook + automated daily triage"
      },
      {
        counter: "03 / 03",
        eyebrow: "STEP 03 · DATA-DRIVEN GROWTH",
        title: "Spot hidden sales and operational leaks with clean data.",
        desc:
          "Once workflows run consistently, we analyze your own pipeline and operations logs to surface stalled quotes, drop-off points, and practical margin gains.",
        deliverable: "Actionable operational audit + iterative tuning"
      }
    ];

    var activeIndex = 0;

    function render(index) {
      activeIndex = ((index % 3) + 3) % 3;
      var leftIndex = (activeIndex + 2) % 3;
      var rightIndex = (activeIndex + 1) % 3;

      cards.forEach(function (card) {
        var idx = Number(card.getAttribute("data-step-index"));
        if (idx === activeIndex) {
          card.setAttribute("data-pos", "center");
        } else if (idx === leftIndex) {
          card.setAttribute("data-pos", "left");
        } else if (idx === rightIndex) {
          card.setAttribute("data-pos", "right");
        }
      });

      cardButtons.forEach(function (btn) {
        var idx = Number(btn.getAttribute("data-step-index"));
        btn.setAttribute("aria-pressed", String(idx === activeIndex));
      });

      var activeData = steps[activeIndex];
      if (counterEl) counterEl.textContent = activeData.counter;
      if (eyebrowEl) eyebrowEl.textContent = activeData.eyebrow;
      if (titleEl) titleEl.textContent = activeData.title;
      if (descEl) descEl.textContent = activeData.desc;
      if (deliverableEl) deliverableEl.textContent = activeData.deliverable;
    }

    cardButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetIdx = Number(btn.getAttribute("data-step-index"));
        render(targetIdx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        render(activeIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        render(activeIndex + 1);
      });
    }

    render(0);
  }

  /* ------------------------------------------------------------------------
     4. Technical Prototypes + 1-Switch Visibility + Accessible Modal
     ------------------------------------------------------------------------ */
  function initConfigAndPrototypes(config, projects) {
    var showPrototypes = config && config.show_prototypes !== false;

    // Apply config brand & contact links cleanly
    var brandName = sanitizeDash((config && config.brand_name) || "Dhruv");
    document.querySelectorAll("[data-config-brand]").forEach(function (el) {
      el.textContent = brandName;
    });

    if (config && config.tagline) {
      var taglineEl = document.querySelector("[data-config-tagline]");
      if (taglineEl) taglineEl.textContent = sanitizeDash(config.tagline);
    }

    var waNum = (config && config.whatsapp_number) || "919166124064";
    var waDisplay = (config && config.whatsapp_display) || "+91 9166 124 064";
    var email = (config && config.email) || "bha201542@gmail.com";

    document.querySelectorAll("[data-config-whatsapp]").forEach(function (el) {
      el.setAttribute("href", "https://wa.me/" + waNum);
      if (el.textContent.indexOf("WhatsApp:") !== -1) {
        el.textContent = "WhatsApp: " + waDisplay;
      } else {
        el.textContent = waDisplay;
      }
    });

    document.querySelectorAll("[data-config-email]").forEach(function (el) {
      setGmailLink(el, email);
      el.textContent = email;
    });

    var copyEmailButton = document.getElementById("copy-email-button");
    if (copyEmailButton) {
      var copyTimer = 0;
      copyEmailButton.addEventListener("click", function () {
        if (!window.navigator.clipboard || !window.navigator.clipboard.writeText) {
          copyEmailButton.textContent = "Select Email";
          copyEmailButton.setAttribute("aria-label", "Clipboard unavailable; select the email address");
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyEmailButton.textContent = "Copy Email";
            copyEmailButton.setAttribute("aria-label", "Copy email address");
          }, 2000);
          return;
        }

        window.navigator.clipboard.writeText(email).then(function () {
          copyEmailButton.textContent = "Copied!";
          copyEmailButton.setAttribute("aria-label", "Email address copied");
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyEmailButton.textContent = "Copy Email";
            copyEmailButton.setAttribute("aria-label", "Copy email address");
          }, 2000);
        }).catch(function () {
          copyEmailButton.textContent = "Copy Email";
          copyEmailButton.setAttribute("aria-label", "Copy unavailable; select the email address");
        });
      });
    }

    // 1-switch hide/show for #work and nav links
    var workSection = document.getElementById("work");
    var protoDivider = document.querySelector("[data-prototypes-divider]");
    var protoNavItems = document.querySelectorAll("[data-prototypes-nav]");

    if (!showPrototypes) {
      if (workSection) workSection.hidden = true;
      if (protoDivider) protoDivider.hidden = true;
      protoNavItems.forEach(function (item) {
        item.hidden = true;
      });
      return;
    }

    if (workSection) workSection.hidden = false;
    if (protoDivider) protoDivider.hidden = false;
    protoNavItems.forEach(function (item) {
      item.hidden = false;
    });

    var grid = document.getElementById("prototypes-grid");
    if (!grid) return;

    var list = Array.isArray(projects) ? projects : FALLBACK_PROJECTS;
    grid.innerHTML = list
      .map(function (proj) {
        var toneClass =
          proj.status_tone === "info" ? "status-badge--info" : "status-badge--success";
        var metricsHtml = (proj.metrics || [])
          .map(function (m) {
            return (
              '<div class="prototype-stat-item">' +
              '<span class="prototype-stat-k">' +
              escapeHtml(sanitizeDash(m.label)) +
              "</span>" +
              '<span class="prototype-stat-v">' +
              escapeHtml(sanitizeDash(m.value)) +
              "</span>" +
              "</div>"
            );
          })
          .join("");

        var pillsHtml = (proj.tech_pills || [])
          .map(function (pill) {
            return '<span class="tech-pill">' + escapeHtml(sanitizeDash(pill)) + "</span>";
          })
          .join("");

        return (
          '<article class="card">' +
          '<div class="cluster">' +
          '<span class="eyebrow">' +
          escapeHtml(sanitizeDash(proj.category || "Technical Prototype")) +
          "</span>" +
          '<span class="status-badge ' +
          toneClass +
          ' tabular-nums">' +
          '<span class="status-dot" aria-hidden="true"></span>' +
          "<span>" +
          escapeHtml(sanitizeDash(proj.status)) +
          "</span>" +
          "</span>" +
          "</div>" +
          '<h3 class="card-title">' +
          escapeHtml(sanitizeDash(proj.title)) +
          "</h3>" +
          '<p class="card-muted">' +
          escapeHtml(sanitizeDash(proj.summary)) +
          "</p>" +
          '<div class="prototype-stat-strip tabular-nums">' +
          metricsHtml +
          "</div>" +
          '<div class="cluster">' +
          pillsHtml +
          "</div>" +
          '<div class="card-footer">' +
          '<button type="button" class="btn btn-secondary js-open-prototype motion-group-b" data-motion-group="b" data-motion-label="View Architecture" data-motion-arrow="→" aria-label="View Architecture" data-project-id="' +
          escapeHtml(proj.id) +
          '">View Architecture →</button>' +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    initProjectModal(list);
  }

  function initProjectModal(projects) {
    var dialog = document.getElementById("project-modal");
    var closeBtn = document.getElementById("modal-close-btn");
    var requestLink = document.getElementById("modal-request-link");
    var categoryEl = document.getElementById("modal-project-category");
    var titleEl = document.getElementById("modal-project-title");
    var summaryEl = document.getElementById("modal-project-summary");
    var problemEl = document.getElementById("modal-project-problem");
    var solutionEl = document.getElementById("modal-project-solution");
    var metricsEl = document.getElementById("modal-project-metrics");
    var pillsEl = document.getElementById("modal-project-pills");
    var statusEl = document.getElementById("modal-project-status");
    var bottleneckInput = document.getElementById("field-bottleneck");

    if (!dialog) return;

    var lastTrigger = null;

    function closeModal(restoreFocus) {
      dialog.classList.remove("is-open");
      dialog.hidden = true;
      dialog.inert = true;
      dialog.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("modal-scroll-locked");
      document.body.classList.remove("modal-scroll-locked");
      if (restoreFocus !== false && lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    function openModal(project, triggerEl) {
      lastTrigger = triggerEl || null;
      if (categoryEl) {
        categoryEl.textContent = sanitizeDash(project.category || "TECHNICAL PROTOTYPE");
      }
      if (titleEl) titleEl.textContent = sanitizeDash(project.title);
      if (summaryEl) summaryEl.textContent = sanitizeDash(project.summary);
      if (problemEl) problemEl.textContent = sanitizeDash(project.workflow_problem);
      if (solutionEl) solutionEl.textContent = sanitizeDash(project.harness_solution);

      if (metricsEl) {
        metricsEl.innerHTML = (project.metrics || [])
          .map(function (m) {
            return (
              '<div class="prototype-stat-item">' +
              '<span class="prototype-stat-k">' +
              escapeHtml(sanitizeDash(m.label)) +
              "</span>" +
              '<span class="prototype-stat-v">' +
              escapeHtml(sanitizeDash(m.value)) +
              "</span>" +
              "</div>"
            );
          })
          .join("");
      }

      if (pillsEl) {
        pillsEl.innerHTML = (project.tech_pills || [])
          .map(function (pill) {
            return '<span class="tech-pill">' + escapeHtml(sanitizeDash(pill)) + "</span>";
          })
          .join("");
      }

      if (statusEl) {
        statusEl.className =
          "status-badge " +
          (project.status_tone === "info" ? "status-badge--info" : "status-badge--success");
        statusEl.innerHTML =
          '<span class="status-dot" aria-hidden="true"></span><span>' +
          escapeHtml(sanitizeDash(project.status)) +
          "</span>";
      }

      dialog.hidden = false;
      dialog.inert = false;
      dialog.setAttribute("aria-hidden", "false");
      dialog.classList.add("is-open");
      document.documentElement.classList.add("modal-scroll-locked");
      document.body.classList.add("modal-scroll-locked");
      if (closeBtn) closeBtn.focus();
    }

    document.querySelectorAll(".js-open-prototype").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pid = btn.getAttribute("data-project-id");
        var found = projects.find(function (p) {
          return p.id === pid;
        });
        if (found) openModal(found, btn);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    if (requestLink) {
      requestLink.addEventListener("click", function (event) {
        event.preventDefault();
        var prototypeTitle = titleEl ? titleEl.textContent.trim() : "this prototype";
        if (bottleneckInput && !bottleneckInput.value.trim()) {
          bottleneckInput.value = "Interested in a workflow similar to " + prototypeTitle + ": ";
        }
        closeModal(false);
        var contactSection = document.getElementById("contact");
        if (contactSection) {
          var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          contactSection.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    }

    // Backdrop click closes the accessible overlay cleanly.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!dialog.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab") return;
      var focusable = Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(function (element) {
        return !element.hidden && element.getAttribute("aria-hidden") !== "true";
      });
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Diagnostic Contact Form Validation (#contact)
     ------------------------------------------------------------------------ */
  function initDiagnosticForm(config) {
    var form = document.getElementById("workflow-fit-form");
    var banner = document.getElementById("form-confirmation");
    var bannerText = document.getElementById("form-confirmation-text");
    var waFollowup = document.getElementById("form-whatsapp-followup");
    var emailFollowup = document.getElementById("form-email-followup");
    var submitButton = form ? form.querySelector("[data-form-submit]") : null;

    if (!form) return;

    var fields = [
      {
        input: document.getElementById("field-name"),
        error: document.getElementById("error-name"),
        validate: function (val) {
          return val.trim().length >= 2 ? "" : "Please enter your name.";
        }
      },
      {
        input: document.getElementById("field-business"),
        error: document.getElementById("error-business"),
        validate: function (val) {
          return val.trim().length >= 2 ? "" : "Please enter your business type.";
        }
      },
      {
        input: document.getElementById("field-team-size"),
        error: document.getElementById("error-team-size"),
        validate: function (val) {
          return val.trim() ? "" : "Please choose your team size.";
        }
      },
      {
        input: document.getElementById("field-email"),
        error: document.getElementById("error-email"),
        validate: function (val) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
            ? ""
            : "Please enter a valid email address.";
        }
      },
      {
        input: document.getElementById("field-bottleneck"),
        error: document.getElementById("error-bottleneck"),
        validate: function (val) {
          return val.trim().length >= 10
            ? ""
            : "Please describe the manual bottleneck (at least 10 characters).";
        }
      }
    ];

    function setFieldError(item, msg) {
      if (!item.input || !item.error) return;
      if (msg) {
        item.input.setAttribute("aria-invalid", "true");
        item.input.setAttribute("aria-describedby", item.error.id);
        item.error.textContent = msg;
        item.error.hidden = false;
      } else {
        item.input.removeAttribute("aria-invalid");
        item.input.removeAttribute("aria-describedby");
        item.error.textContent = "";
        item.error.hidden = true;
      }
    }

    fields.forEach(function (item) {
      if (!item.input) return;
      var evt = item.input.tagName === "SELECT" ? "change" : "input";
      item.input.addEventListener(evt, function () {
        if (item.input.getAttribute("aria-invalid") === "true") {
          setFieldError(item, item.validate(item.input.value));
        }
      });
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      var firstInvalid = null;

      fields.forEach(function (item) {
        var msg = item.validate(item.input ? item.input.value : "");
        setFieldError(item, msg);
        if (msg && !firstInvalid && item.input) {
          firstInvalid = item.input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        if (banner) banner.hidden = true;
        return;
      }

      var nameVal = fields[0].input.value.trim();
      var bizVal = fields[1].input.value.trim();
      var sizeVal = fields[2].input.value.trim();
      var emailVal = fields[3].input.value.trim();
      var bottleneckVal = fields[4].input.value.trim();
      var payload = {
        name: nameVal,
        email: emailVal,
        business: bizVal,
        team_size: sizeVal,
        bottleneck: bottleneckVal,
        website: form.elements.website ? form.elements.website.value : ""
      };
      var waNum = (config && config.whatsapp_number) || "919166124064";
      var waDisplay = (config && config.whatsapp_display) || "+91 9166 124 064";
      var email = (config && config.email) || "bha201542@gmail.com";
      var briefFields = [
        ["Name", payload.name],
        ["Email", payload.email],
        ["Business Type", payload.business],
        ["Team Size", payload.team_size],
        ["Biggest Manual Bottleneck", payload.bottleneck]
      ];
      var briefBody = "Workflow Fit Brief\n\n" + briefFields.map(function (entry) {
        return entry[0] + ": " + entry[1];
      }).join("\n\n");
      var emailSubject = "Workflow Fit Brief: " + nameVal;

      if (waFollowup) {
        waFollowup.setAttribute(
          "href",
          "https://wa.me/" + waNum + "?text=" + encodeURIComponent(briefBody)
        );
        waFollowup.textContent = "Continue on WhatsApp (" + waDisplay + ")";
      }
      if (emailFollowup) {
        setGmailLink(emailFollowup, email, emailSubject, briefBody);
      }

      if (banner) {
        banner.hidden = true;
        banner.classList.remove("banner-status--fallback");
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.classList.add("is-loading");
        submitButton.setAttribute("aria-label", "Sending brief...");
      }
      form.setAttribute("aria-busy", "true");

      var succeeded = false;
      try {
        var response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        var data = await response.json();
        succeeded = Boolean(response.ok && data && data.ok);
      } catch (error) {
        succeeded = false;
      }

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.classList.remove("is-loading");
        submitButton.setAttribute("aria-label", "Request Workflow Review");
      }
      form.removeAttribute("aria-busy");

      if (succeeded) {
        if (bannerText) {
          bannerText.textContent =
            "Brief sent directly to Dhruv. For a faster reply, you can also send it on WhatsApp below.";
        }
        if (banner) {
          banner.classList.remove("banner-status--fallback");
          banner.hidden = false;
        }
        form.reset();
        fields.forEach(function (item) {
          setFieldError(item, "");
        });
      } else {
        if (bannerText) {
          bannerText.textContent =
            "I couldn't send this directly right now. Please use Open in Gmail or WhatsApp below; your brief is prefilled.";
        }
        if (banner) {
          banner.classList.add("banner-status--fallback");
          banner.hidden = false;
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Master MOTION ON / OFF Switch (Desktop & Reduced-Motion Aware)
     ------------------------------------------------------------------------ */
  function initMotionSwitch() {
    var pill = document.getElementById("motion-toggle-pill");
    var label = document.getElementById("motion-pill-label");
    var STORAGE_KEY = "dhruv_motion_pref";
    var desktopQuery = window.matchMedia("(min-width: 768px)");
    var finePointerQuery = window.matchMedia("(any-pointer: fine)");
    var desktopDefaultQuery = window.matchMedia("(min-width: 1024px)");
    var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var userMotionOverride = false;

    function readPref() {
      try {
        return window.localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        return null;
      }
    }

    function writePref(val) {
      try {
        window.localStorage.setItem(STORAGE_KEY, val);
      } catch (e) {
        /* ignore storage restrictions */
      }
    }

    function canRunMotion() {
      return (
        desktopQuery.matches &&
        finePointerQuery.matches &&
        document.documentElement.getAttribute("data-ship-eligible") === "true"
      );
    }

    function applyMotionState() {
      var pref = readPref();
      var shouldDefaultToMotion =
        !reducedMotionQuery.matches &&
        (pref === "on" || (pref !== "off" && desktopDefaultQuery.matches));
      var active = canRunMotion() && (userMotionOverride ? pref === "on" : shouldDefaultToMotion);
      document.documentElement.setAttribute("data-motion", active ? "on" : "off");
      if (pill) pill.setAttribute("aria-pressed", String(active));
      if (label) label.textContent = active ? "MOTION ON" : "MOTION OFF";
      if (window.DhruvParticles && typeof window.DhruvParticles.syncState === "function") {
        window.DhruvParticles.syncState();
      }
      syncMotionEffects();
      syncMobileScrollReveals();
    }

    if (pill) {
      pill.addEventListener("click", function () {
        if (!canRunMotion()) {
          applyMotionState();
          return;
        }
        var current = document.documentElement.getAttribute("data-motion") === "on";
        var next = !current;
        userMotionOverride = true;
        writePref(next ? "on" : "off");
        applyMotionState();
      });
    }

    [desktopQuery, finePointerQuery, desktopDefaultQuery, reducedMotionQuery].forEach(
      function (query) {
        if (typeof query.addEventListener === "function") {
          query.addEventListener("change", applyMotionState);
        } else if (typeof query.addListener === "function") {
          query.addListener(applyMotionState);
        }
      }
    );

    document.addEventListener("shipcapabilitychange", applyMotionState);
    window.addEventListener("resize", applyMotionState, { passive: true });

    applyMotionState();
  }

  async function bootstrap() {
    initMobileDrawer();
    initDisciplineTabs();
    initProcessShowcase();

    var results = await Promise.all([
      loadJson("site_config.json", FALLBACK_CONFIG),
      loadJson("projects.json", FALLBACK_PROJECTS)
    ]);

    var config = results[0] || FALLBACK_CONFIG;
    var projects = results[1] || FALLBACK_PROJECTS;

    initConfigAndPrototypes(config, projects);
    initDiagnosticForm(config);
    prepareMotionControls();
    initRollingText();
    initMotionSwitch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
