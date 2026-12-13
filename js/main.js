/* ==========================================================================
   js/main.js: Phase 2 Static Portfolio Interactions Only
   Zero GSAP, zero Lenis, zero 3D canvas code.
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

  function sanitizeDash(text) {
    return String(text || "").replace(/\u2014/g, ": ");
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

    if (!toggleBtn || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      setElHidden(iconBars, open);
      setElHidden(iconClose, !open);
      if (open && closeBtn) {
        closeBtn.focus();
      }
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
  }

  /* ------------------------------------------------------------------------
     2. About Section 3-Tab Dot Stage (Build / Train / Grow)
     ------------------------------------------------------------------------ */
  function initDisciplineTabs() {
    var tabs = document.querySelectorAll(".js-discipline-tab");
    var stageTag = document.getElementById("discipline-stage-tag");
    var stageFooter = document.getElementById("discipline-stage-footer");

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
      el.setAttribute("href", "mailto:" + email);
      el.textContent = email;
    });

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
          '<button type="button" class="btn btn-secondary js-open-prototype" data-project-id="' +
          escapeHtml(proj.id) +
          '">View Architecture &rarr;</button>' +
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

    if (!dialog) return;

    var lastTrigger = null;

    function closeModal() {
      if (typeof dialog.close === "function" && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
      if (lastTrigger && typeof lastTrigger.focus === "function") {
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

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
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
      requestLink.addEventListener("click", function () {
        if (typeof dialog.close === "function" && dialog.open) {
          dialog.close();
        }
      });
    }

    // Backdrop click closes dialog cleanly
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        closeModal();
      }
    });

    // Ensure focus restores cleanly on Escape key close
    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeModal();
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
        input: document.getElementById("field-contact"),
        error: document.getElementById("error-contact"),
        validate: function (val) {
          var clean = val.trim();
          var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
          var phoneDigits = clean.replace(/\D/g, "");
          var phoneOk = phoneDigits.length >= 10 && phoneDigits.length <= 15;
          return emailOk || phoneOk
            ? ""
            : "Please enter a valid email address or 10-digit phone number.";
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

    form.addEventListener("submit", function (event) {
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
      var contactVal = fields[3].input.value.trim();
      var bottleneckVal = fields[4].input.value.trim();

      var waNum = (config && config.whatsapp_number) || "919166124064";
      var waDisplay = (config && config.whatsapp_display) || "+91 9166 124 064";
      var waMessage =
        "Workflow Review Request\n" +
        "Name: " + nameVal + "\n" +
        "Business: " + bizVal + "\n" +
        "Team Size: " + sizeVal + "\n" +
        "Contact: " + contactVal + "\n" +
        "Bottleneck: " + bottleneckVal;

      if (waFollowup) {
        waFollowup.setAttribute(
          "href",
          "https://wa.me/" + waNum + "?text=" + encodeURIComponent(waMessage)
        );
        waFollowup.textContent = "Continue on WhatsApp (" + waDisplay + ")";
      }

      if (bannerText) {
        bannerText.textContent =
          "Thank you, " +
          nameVal +
          ". Your workflow review for " +
          bizVal +
          " (" +
          sizeVal +
          " team) is ready. For the fastest response, continue directly via WhatsApp or email below.";
      }

      if (banner) banner.hidden = false;
      form.reset();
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
    var finePointerQuery = window.matchMedia("(pointer: fine)");
    var coarsePointerQuery = window.matchMedia("(pointer: coarse)");
    var desktopDefaultQuery = window.matchMedia("(min-width: 1024px)");
    var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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
        !coarsePointerQuery.matches &&
        !reducedMotionQuery.matches &&
        document.documentElement.getAttribute("data-ship-eligible") === "true"
      );
    }

    function applyMotionState() {
      var pref = readPref();
      var active = canRunMotion() && (pref === "on" || (pref !== "off" && desktopDefaultQuery.matches));
      document.documentElement.setAttribute("data-motion", active ? "on" : "off");
      if (pill) pill.setAttribute("aria-pressed", String(active));
      if (label) label.textContent = active ? "MOTION ON" : "MOTION OFF";
      if (window.DhruvParticles && typeof window.DhruvParticles.syncState === "function") {
        window.DhruvParticles.syncState();
      }
    }

    if (pill) {
      pill.addEventListener("click", function () {
        if (!canRunMotion()) {
          applyMotionState();
          return;
        }
        var current = document.documentElement.getAttribute("data-motion") === "on";
        var next = !current;
        writePref(next ? "on" : "off");
        applyMotionState();
      });
    }

    [desktopQuery, finePointerQuery, coarsePointerQuery, desktopDefaultQuery, reducedMotionQuery].forEach(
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
    initMotionSwitch();

    var results = await Promise.all([
      loadJson("site_config.json", FALLBACK_CONFIG),
      loadJson("projects.json", FALLBACK_PROJECTS)
    ]);

    var config = results[0] || FALLBACK_CONFIG;
    var projects = results[1] || FALLBACK_PROJECTS;

    initConfigAndPrototypes(config, projects);
    initDiagnosticForm(config);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
