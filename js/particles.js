/* ==========================================================================
   js/particles.js: Stage 2 3D Math Particle Fields
   Zero hardcoded #hex literals (reads tokens.css + calibrated RGB tones).
   Stage 2 (#disciplines-dot-stage): 3,000 micro-dots (0.8-1.4px) rendering
     3D undulating wave grid (Build), radial ripple bowl (Train), and
     breathing spherical constellation (Grow) with Gaussian pointer ripple.
   ========================================================================== */

(function () {
  "use strict";

  function setHidden(el, hide) {
    if (!el) return;
    if (hide) {
      el.setAttribute("hidden", "");
    } else {
      el.removeAttribute("hidden");
    }
  }

  function parseCssColorToRgb(value, fallbackRgb) {
    var v = (value || "").trim();
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      return [
        parseInt(v.slice(1, 3), 16),
        parseInt(v.slice(3, 5), 16),
        parseInt(v.slice(5, 7), 16)
      ];
    }
    var m = v.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (m) {
      return [Number(m[1]), Number(m[2]), Number(m[3])];
    }
    return fallbackRgb;
  }

  function getPalette() {
    var cs = getComputedStyle(document.documentElement);
    return {
      amberDeep: parseCssColorToRgb(cs.getPropertyValue("--accent-amber"), [200, 100, 40]),
      amberBright: parseCssColorToRgb(cs.getPropertyValue("--accent-gold"), [226, 152, 85]),
      cream: parseCssColorToRgb(cs.getPropertyValue("--bg-page"), [245, 239, 230]),
      stone: parseCssColorToRgb(cs.getPropertyValue("--dot-grid-light"), [212, 199, 182])
    };
  }

  function drawCursorSunlightGlow(ctx, mouse, width, height, palette) {
    if (!mouse.active) return;
    var glowR = Math.max(96, Math.min(width, height) * 0.34);
    var grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, glowR);
    grad.addColorStop(
      0,
      "rgba(" + palette.amberBright[0] + "," + palette.amberBright[1] + "," + palette.amberBright[2] + ",0.18)"
    );
    grad.addColorStop(
      0.45,
      "rgba(" + palette.amberDeep[0] + "," + palette.amberDeep[1] + "," + palette.amberDeep[2] + ",0.07)"
    );
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ========================================================================
     STAGE 2: 3-TAB 3D MATHEMATICAL DOT FIELDS (~3,000 ULTRA-FINE MICRO-DOTS)
     - Build: Undulating 3D wave grid
     - Train: Radial bowl dipping to center with pulsing rings
     - Grow:  Breathing 3D spherical constellation cloud
     ======================================================================== */
  function createDisciplinesStage(stageEl, canvasEl, palette) {
    var ctx = canvasEl.getContext("2d");
    var COLS = 60;
    var ROWS = 50;
    var COUNT = COLS * ROWS; /* 3,000 micro-dots */

    var currentDiscipline = "build";
    var particles = [];

    function evaluateTarget(mode, u, v, time, idx, out) {
      var x = 0;
      var y = 0;
      var z = 0;
      var rgb = palette.cream;

      if (mode === "build") {
        x = (u - 0.5) * 3.0;
        y = (v - 0.5) * 1.8;
        z = 0.10 * Math.sin(x * 2.3 + time) * Math.cos(y * 2.0 - time * 0.7);
        var crest = (z / 0.10 + 1) * 0.5;
        if (crest > 0.68) {
          rgb = palette.amberBright;
        } else if (crest > 0.36) {
          rgb = palette.cream;
        } else {
          rgb = palette.stone;
        }
      } else if (mode === "train") {
        var angleT = v * Math.PI * 2;
        var radiusT = 0.04 + u * 1.25;
        x = radiusT * Math.cos(angleT);
        y = radiusT * Math.sin(angleT);
        var ripple = Math.sin(radiusT * 18.0 - time * 1.8);
        /* Positive depth recedes inward, keeping the concentric tunnel front-on. */
        z = 0.62 * Math.exp(-radiusT * 2.8) + 0.06 * ripple;

        if (radiusT < 0.24 || ripple > 0.58) {
          rgb = radiusT < 0.18 ? palette.amberDeep : palette.amberBright;
        } else if (radiusT < 0.82) {
          rgb = palette.cream;
        } else {
          rgb = palette.stone;
        }
      } else {
        /* Grow: Breathing 3D spherical cloud */
        var latitude = Math.PI * u;
        var angleG = v * Math.PI * 2;
        var r = 0.9 + 0.035 * Math.sin(time + angleG * 3);
        x = r * Math.sin(latitude) * Math.cos(angleG);
        y = r * Math.cos(latitude);
        z = r * Math.sin(latitude) * Math.sin(angleG);

        if (idx % 11 === 0) {
          rgb = palette.amberBright;
        } else if (Math.sin(latitude) > 0.5) {
          rgb = palette.cream;
        } else {
          rgb = palette.stone;
        }
      }

      out.x = x;
      out.y = y;
      out.z = z;
      out.rgb = rgb;
    }

    var tempOut = { x: 0, y: 0, z: 0, rgb: palette.cream };
    for (var row = 0; row < ROWS; row++) {
      var v = ROWS === 1 ? 0.5 : row / (ROWS - 1);
      for (var col = 0; col < COLS; col++) {
        var u = COLS === 1 ? 0.5 : col / (COLS - 1);
        var idx = row * COLS + col;
        evaluateTarget("build", u, v, 0, idx, tempOut);
        particles.push({
          u: u,
          v: v,
          idx: idx,
          cx: tempOut.x,
          cy: tempOut.y,
          cz: tempOut.z,
          cr: tempOut.rgb[0],
          cg: tempOut.rgb[1],
          cb: tempOut.rgb[2],
          ox: 0,
          oy: 0,
          baseR: 0.82 + ((idx * 7) % 10) * 0.052
        });
      }
    }

    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = 0;
    var running = false;
    var inView = true;
    var lastTime = 0;
    var simTime = 0;
    var curRotX = 0;
    var curRotY = 0;
    var mouse = { active: false, x: 0, y: 0, nx: 0, ny: 0 };

    function setDiscipline(key) {
      if (key === "build" || key === "train" || key === "grow") {
        currentDiscipline = key;
      }
    }

    function resize() {
      var rect = canvasEl.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      var nextW = Math.round(rect.width);
      var nextH = Math.round(rect.height);
      var nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW === width && nextH === height && nextDpr === dpr) return;
      dpr = nextDpr;
      width = nextW;
      height = nextH;
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
    }

    function onPointerMove(event) {
      var rect = canvasEl.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.active =
        mouse.x >= 0 &&
        mouse.x <= rect.width &&
        mouse.y >= 0 &&
        mouse.y <= rect.height;
      if (mouse.active) {
        mouse.nx = (mouse.x / rect.width - 0.5) * 2;
        mouse.ny = (mouse.y / rect.height - 0.5) * 2;
      }
    }

    function onPointerLeave() {
      mouse.active = false;
      mouse.nx = 0;
      mouse.ny = 0;
    }

    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerleave", onPointerLeave);

    function frame(now) {
      if (!running || !inView) return;
      var deltaSeconds = lastTime ? Math.min(0.05, (now - lastTime) * 0.001) : 0.016;
      lastTime = now;
      simTime += deltaSeconds;

      var ease = 1 - Math.exp(-9 * deltaSeconds);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      drawCursorSunlightGlow(ctx, mouse, width, height, palette);

      var targetRotX = mouse.active ? -mouse.ny * 0.18 : 0;
      var targetRotY =
        (currentDiscipline === "grow" ? simTime * 0.12 : 0) +
        (mouse.active ? mouse.nx * 0.18 : 0);

      curRotX += (targetRotX - curRotX) * ease;
      curRotY += (targetRotY - curRotY) * ease;

      var cosY = Math.cos(curRotY);
      var sinY = Math.sin(curRotY);
      var cosX = Math.cos(curRotX);
      var sinX = Math.sin(curRotX);

      var cxScreen = width * 0.5;
      var cyScreen = height * 0.5;
      var scaleUnit =
        currentDiscipline === "build"
          ? Math.min(width, height) * 0.56
          : currentDiscipline === "train"
            ? Math.min(width, height) * 0.50
            : Math.min(width, height) * 0.64;
      var fov = 3.5;

      var rippleRadius = Math.max(36, Math.min(width, height) * 0.14);
      var twoRippleSq = 2 * rippleRadius * rippleRadius;
      var maxRipplePush = Math.max(26, Math.min(width, height) * 0.11);

      for (var i = 0; i < COUNT; i++) {
        var p = particles[i];
        evaluateTarget(currentDiscipline, p.u, p.v, simTime, p.idx, tempOut);

        /* Smooth morph & continuous math evaluation with ease = 1 - exp(-9 * dt) */
        p.cx += (tempOut.x - p.cx) * ease;
        p.cy += (tempOut.y - p.cy) * ease;
        p.cz += (tempOut.z - p.cz) * ease;

        p.cr += (tempOut.rgb[0] - p.cr) * ease;
        p.cg += (tempOut.rgb[1] - p.cg) * ease;
        p.cb += (tempOut.rgb[2] - p.cb) * ease;

        /* 3D rotation around Y then X */
        var rx1 = p.cx * cosY - p.cz * sinY;
        var rz1 = p.cx * sinY + p.cz * cosY;
        var ry2 = p.cy * cosX - rz1 * sinX;
        var rz2 = p.cy * sinX + rz1 * cosX;

        var persp = fov / (fov + rz2 + 1.5);
        var sxBase = cxScreen + rx1 * scaleUnit * persp;
        var syBase = cyScreen + ry2 * scaleUnit * persp;

        var targetOx = 0;
        var targetOy = 0;
        var influence = 0;

        if (mouse.active) {
          var dx = sxBase + p.ox - mouse.x;
          var dy = syBase + p.oy - mouse.y;
          var dist2 = dx * dx + dy * dy;
          if (dist2 < twoRippleSq * 4.2) {
            influence = Math.exp(-dist2 / twoRippleSq);
            var dist = Math.sqrt(dist2) || 1;
            targetOx = (dx / dist) * influence * maxRipplePush;
            targetOy = (dy / dist) * influence * maxRipplePush;
          }
        }

        p.ox += (targetOx - p.ox) * ease;
        p.oy += (targetOy - p.oy) * ease;

        var dotR = Math.max(0.8, Math.min(1.4, p.baseR * (0.72 + persp * 0.42)));
        var depthAlpha = Math.max(0.24, Math.min(0.95, 0.28 + (persp - 0.56) * 1.45 + influence * 0.2));

        ctx.fillStyle =
          "rgba(" +
          Math.round(p.cr) +
          "," +
          Math.round(p.cg) +
          "," +
          Math.round(p.cb) +
          "," +
          depthAlpha.toFixed(3) +
          ")";
        ctx.beginPath();
        ctx.arc(sxBase + p.ox, syBase + p.oy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      setHidden(canvasEl, false);
      resize();
      if (!running) {
        running = true;
        lastTime = performance.now();
        if (inView) {
          rafId = window.requestAnimationFrame(frame);
        }
      }
    }

    function stop() {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      setHidden(canvasEl, true);
    }

    function setInView(visible) {
      inView = visible;
      if (running && inView && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(frame);
      } else if (!inView && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    return {
      start: start,
      stop: stop,
      resize: resize,
      setDiscipline: setDiscipline,
      setInView: setInView,
      destroy: function () {
        stop();
        stageEl.removeEventListener("pointermove", onPointerMove);
        stageEl.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }

  /* ========================================================================
     COORDINATOR: Gating, Observers, Fallback SVGs
     ======================================================================== */
  var palette = getPalette();
  var discStageEl = document.getElementById("disciplines-dot-stage");
  var discCanvasEl = document.getElementById("disciplines-particle-canvas");
  var discModeLabel = document.getElementById("disciplines-stage-mode-label");

  var activeDiscipline = "build";

  var discCtrl =
    discStageEl && discCanvasEl
      ? createDisciplinesStage(discStageEl, discCanvasEl, palette)
      : null;

  function syncDisciplineFallbacks(showFallback) {
    ["build", "train", "grow"].forEach(function (key) {
      var svg = document.getElementById("discipline-svg-" + key);
      if (!svg) return;
      setHidden(svg, !(showFallback && key === activeDiscipline));
    });
  }

  function isDesktopParticleCapable() {
    var splitScreenOrDesktop = window.matchMedia("(min-width: 768px)").matches;
    var fine = window.matchMedia("(pointer: fine)").matches;
    var coarse = window.matchMedia("(pointer: coarse)").matches;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var shipEligible = document.documentElement.getAttribute("data-ship-eligible") === "true";
    var motionAttr = document.documentElement.getAttribute("data-motion") === "on";
    return splitScreenOrDesktop && fine && !coarse && !reduced && shipEligible && motionAttr;
  }

  function syncState() {
    var active = isDesktopParticleCapable() && document.visibilityState !== "hidden";

    if (discCtrl) {
      if (active) {
        syncDisciplineFallbacks(false);
        discCtrl.start();
        if (discModeLabel) discModeLabel.textContent = "3D MATH FIELD";
      } else {
        discCtrl.stop();
        syncDisciplineFallbacks(true);
        if (discModeLabel) discModeLabel.textContent = "2D VECTOR STAGE";
      }
    }
  }

  function setDiscipline(key) {
    activeDiscipline = key;
    if (discCtrl) discCtrl.setDiscipline(key);
    if (!isDesktopParticleCapable()) {
      syncDisciplineFallbacks(true);
    } else {
      syncDisciplineFallbacks(false);
    }
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === discStageEl && discCtrl) {
            discCtrl.setInView(entry.isIntersecting);
          }
        });
      },
      { threshold: 0.05 }
    );
    if (discStageEl) io.observe(discStageEl);
  }

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      if (isDesktopParticleCapable()) {
        if (discCtrl) discCtrl.resize();
      } else {
        syncState();
      }
    });
    if (discStageEl) ro.observe(discStageEl);
  }

  document.addEventListener("visibilitychange", syncState);
  document.addEventListener("shipcapabilitychange", syncState);

  [
    "(min-width: 768px)",
    "(pointer: fine)",
    "(pointer: coarse)",
    "(prefers-reduced-motion: reduce)"
  ].forEach(function (query) {
    var mediaQuery = window.matchMedia(query);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", syncState);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(syncState);
    }
  });

  window.addEventListener("resize", syncState, { passive: true });

  window.DhruvParticles = {
    syncState: syncState,
    setDiscipline: setDiscipline,
    isActive: isDesktopParticleCapable,
    destroy: function () {
      if (discCtrl) discCtrl.destroy();
    }
  };
})();
