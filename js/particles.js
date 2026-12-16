/* ==========================================================================
   js/particles.js: Stage 2 Math Fields + Grow F1 CAD Blueprint
   Zero hardcoded #hex literals (reads tokens.css + calibrated RGB tones).
   Stage 2 (#disciplines-dot-stage): 3,000 micro-dots (0.8-1.4px) render the
     Build wave grid and Train ripple bowl; Grow uses a hidden-line F1 model.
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

  var canvasFadeTimers = new WeakMap();

  function fadeStageCanvas(canvas, show, onFinish) {
    if (!canvas) return;
    var timer = canvasFadeTimers.get(canvas);
    if (timer) {
      window.clearTimeout(timer);
      canvasFadeTimers.delete(canvas);
    }

    canvas.style.transition = "opacity 280ms var(--ease-standard)";
    canvas.style.willChange = "opacity";
    canvas.style.pointerEvents = "none";

    if (show) {
      var wasHidden = canvas.hasAttribute("hidden");
      if (wasHidden) {
        canvas.style.opacity = "0";
        setHidden(canvas, false);
      }
      window.requestAnimationFrame(function () {
        canvas.style.opacity = "1";
      });
      if (typeof onFinish === "function") onFinish();
      return;
    }

    if (canvas.hasAttribute("hidden")) {
      if (typeof onFinish === "function") onFinish();
      return;
    }

    canvas.style.opacity = "0";
    timer = window.setTimeout(function () {
      setHidden(canvas, true);
      canvas.style.willChange = "auto";
      canvasFadeTimers.delete(canvas);
      if (typeof onFinish === "function") onFinish();
    }, 300);
    canvasFadeTimers.set(canvas, timer);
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
   STAGE 2: BUILD / TRAIN 3D MATHEMATICAL DOT FIELDS
     - Build: Undulating 3D wave grid
     - Train: Radial bowl dipping to center with pulsing rings
     - Grow:  Hidden-line F1 CAD blueprint (separate WebGL controller below)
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

    function pause() {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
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
      pause: pause,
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

  function createGrowBlueprint(stageEl, canvasEl, canShow, onReady, onError) {
    var THREE = null;
    var GLTFLoader = null;
    var DRACOLoader = null;
    var dracoLoader = null;
    var renderer = null;
    var scene = null;
    var camera = null;
    var vehicle = null;
    var framingBounds = null;
    var loadPromise = null;
    var modelBuffer = null;
    var loadFailed = false;
    var running = false;
    var inView = true;
    var rafId = 0;
    var lastFrameTime = 0;
    var turntable = 0;
    var renderWidth = 0;
    var renderHeight = 0;
    var presented = false;
    var pointerX = 0;
    var pointerY = 0;
    var tiltX = 0;
    var tiltY = 0;
    var stageBackground = "";

    function isCurrent() {
      return running && inView && canShow();
    }

    function updateFrame(now) {
      if (!isCurrent() || !renderer || !scene || !camera || !vehicle) {
        rafId = 0;
        return;
      }

      var deltaSeconds = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) * 0.001) : 0.016;
      lastFrameTime = now;
      turntable += deltaSeconds * 0.16;
      tiltX += ((-pointerY * 0.055) - tiltX) * (1 - Math.exp(-5 * deltaSeconds));
      tiltY += ((pointerX * 0.095) - tiltY) * (1 - Math.exp(-5 * deltaSeconds));
      vehicle.rotation.x = 0.35 + tiltX;
      vehicle.rotation.y = -0.65 + turntable + tiltY;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(updateFrame);
    }

    function resize() {
      if (!renderer || !camera) return;
      var rect = canvasEl.parentElement.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      var nextWidth = Math.round(rect.width);
      var nextHeight = Math.round(rect.height);
      if (nextWidth === renderWidth && nextHeight === renderHeight) return;
      renderWidth = nextWidth;
      renderHeight = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(renderWidth, renderHeight, false);
      camera.aspect = renderWidth / renderHeight;
      camera.updateProjectionMatrix();
      if (vehicle) fitCamera();
      if (scene && vehicle) renderer.render(scene, camera);
    }

    function fitCamera() {
      if (!camera || !vehicle || !framingBounds || !THREE) return;

      var center = framingBounds.getCenter(new THREE.Vector3());
      var min = framingBounds.min;
      var max = framingBounds.max;
      var corners = [
        new THREE.Vector3(min.x, min.y, min.z),
        new THREE.Vector3(min.x, min.y, max.z),
        new THREE.Vector3(min.x, max.y, min.z),
        new THREE.Vector3(min.x, max.y, max.z),
        new THREE.Vector3(max.x, min.y, min.z),
        new THREE.Vector3(max.x, min.y, max.z),
        new THREE.Vector3(max.x, max.y, min.z),
        new THREE.Vector3(max.x, max.y, max.z)
      ];
      var xTilts = [0.35 - 0.055, 0.35, 0.35 + 0.055];
      var verticalHalfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
      var aspect = Math.max(camera.aspect, 0.1);
      var horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * aspect);
      var widthDistance = 1;
      var heightDistance = 1;
      var rotation = new THREE.Euler(0, 0, 0, "XYZ");
      var orientation = new THREE.Quaternion();

      for (var tiltIndex = 0; tiltIndex < xTilts.length; tiltIndex++) {
        rotation.x = xTilts[tiltIndex];
        for (var yawIndex = 0; yawIndex < 72; yawIndex++) {
          rotation.y = (yawIndex / 72) * Math.PI * 2;
          orientation.setFromEuler(rotation);

          for (var cornerIndex = 0; cornerIndex < corners.length; cornerIndex++) {
            var point = corners[cornerIndex]
              .clone()
              .sub(center)
              .multiplyScalar(vehicle.scale.x)
              .applyQuaternion(orientation);
            widthDistance = Math.max(
              widthDistance,
              point.z + Math.abs(point.x) / (Math.tan(horizontalHalfFov) * 0.8502)
            );
            heightDistance = Math.max(
              heightDistance,
              point.z + Math.abs(point.y) / (Math.tan(verticalHalfFov) * 0.82)
            );
          }
        }
      }

      var distance = Math.max(widthDistance, heightDistance, 1);
      camera.position.set(0, 0, distance);
      camera.near = Math.max(0.01, distance / 100);
      camera.far = distance * 20;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }

    function buildBlueprint(gltf) {
      var tokenStyles = getComputedStyle(document.documentElement);
      stageBackground = tokenStyles.getPropertyValue("--bg-dark").trim();
      var creamLine = tokenStyles.getPropertyValue("--text-light").trim();
      var amberLine = tokenStyles.getPropertyValue("--accent-amber-footer-hover").trim();

      scene = new THREE.Scene();
      scene.background = new THREE.Color(stageBackground);
      camera = new THREE.PerspectiveCamera(34, 1, 0.01, 100);
      vehicle = new THREE.Group();
      var model = gltf.scene.clone(true);
      vehicle.add(model);

      var sourceBounds = new THREE.Box3().setFromObject(model);
      if (sourceBounds.isEmpty()) throw new Error("The F1 model has no visible geometry.");
      var sourceCenter = sourceBounds.getCenter(new THREE.Vector3());
      model.position.sub(sourceCenter);
      vehicle.rotation.set(0, 0, 0);
      scene.add(vehicle);

      vehicle.updateMatrixWorld(true);
      var centeredBounds = new THREE.Box3().setFromObject(vehicle);
      var localCenter = centeredBounds.getCenter(new THREE.Vector3());
      model.position.sub(localCenter);
      vehicle.updateMatrixWorld(true);
      framingBounds = new THREE.Box3().setFromObject(vehicle);

      vehicle.rotation.set(0.35, -0.65, 0);
      vehicle.updateMatrixWorld(true);
      var initialBounds = new THREE.Box3().setFromObject(vehicle);
      var initialSize = initialBounds.getSize(new THREE.Vector3());
      var normalizedScale = 5.1775 / Math.max(initialSize.x, 0.001);
      vehicle.scale.setScalar(normalizedScale);
      vehicle.position.set(0, 0, 0);
      vehicle.updateMatrixWorld(true);

      var coreMaterial = new THREE.MeshBasicMaterial({
        color: stageBackground,
        colorWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        depthWrite: true,
        depthTest: true,
        side: THREE.DoubleSide,
        toneMapped: false
      });
      var mainLineMaterial = new THREE.LineBasicMaterial({
        color: creamLine,
        transparent: true,
        opacity: 0.85,
        depthTest: true,
        depthWrite: false,
        toneMapped: false
      });
      var accentLineMaterial = new THREE.LineBasicMaterial({
        color: amberLine,
        transparent: true,
        opacity: 0.82,
        depthTest: true,
        depthWrite: false,
        toneMapped: false
      });

      model.traverse(function (mesh) {
        if (!mesh.isMesh || !mesh.geometry) return;
        var ancestry = [];
        var parent = mesh;
        while (parent && parent !== model.parent) {
          ancestry.push(parent.name || "");
          parent = parent.parent;
        }
        mesh.material = coreMaterial;
        mesh.renderOrder = 1;

        var edges = new THREE.EdgesGeometry(mesh.geometry, 20);
        var edgeLines = new THREE.LineSegments(edges, mainLineMaterial);
        edgeLines.renderOrder = 2;
        mesh.add(edgeLines);

        if (/(front|rear|drs|sidepod)/i.test(ancestry.join(" "))) {
          var accentEdges = new THREE.EdgesGeometry(mesh.geometry, 20);
          var accentLines = new THREE.LineSegments(accentEdges, accentLineMaterial);
          accentLines.renderOrder = 3;
          mesh.add(accentLines);
        }
      });

      fitCamera();
      resize();
    }

    function presentBlueprint() {
      if (!isCurrent() || !renderer || !vehicle) return;
      resize();
      renderer.render(scene, camera);
      fadeStageCanvas(canvasEl, true);
      if (!presented) {
        presented = true;
        if (typeof onReady === "function") onReady();
      }
      if (!rafId) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(updateFrame);
      }
    }

    function fail(error) {
      loadFailed = true;
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      fadeStageCanvas(canvasEl, false);
      if (canShow() && typeof onError === "function") onError(error);
    }

    function loadModel() {
      if (vehicle) return Promise.resolve(true);
      if (loadFailed) return Promise.resolve(false);
      if (loadPromise) return loadPromise;

      loadPromise = Promise.all([
        import("three"),
        import("three/addons/loaders/GLTFLoader.js"),
        import("three/addons/loaders/DRACOLoader.js")
      ]).then(function (modules) {
        if (!canShow()) return null;
        THREE = modules[0];
        GLTFLoader = modules[1].GLTFLoader;
        DRACOLoader = modules[2].DRACOLoader;
        dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/libs/draco/");
        renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha: true,
          powerPreference: "low-power"
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(stageBackground || getComputedStyle(document.documentElement).getPropertyValue("--bg-dark").trim(), 1);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        if (!modelBuffer) {
          return fetch("./assets/models/f1_car.glb").then(function (response) {
            if (!response.ok) throw new Error("F1 model request failed: " + response.status);
            return response.arrayBuffer();
          });
        }
        return modelBuffer;
      }).then(function (buffer) {
        if (!buffer) return null;
        modelBuffer = buffer;
        var loader = new GLTFLoader();
        loader.setDRACOLoader(dracoLoader);
        var modelDirectory = new URL("./assets/models/", document.baseURI).href;
        return new Promise(function (resolve, reject) {
          loader.parse(
            buffer,
            modelDirectory,
            resolve,
            reject
          );
        });
      }).then(function (gltf) {
        if (!gltf) return false;
        buildBlueprint(gltf);
        if (isCurrent()) presentBlueprint();
        return true;
      }).catch(function (error) {
        fail(error);
        return false;
      }).finally(function () {
        loadPromise = null;
      });

      return loadPromise;
    }

    function start() {
      if (!canShow() || loadFailed) return;
      running = true;
      if (vehicle) {
        presentBlueprint();
      } else {
        loadModel();
      }
    }

    function stop() {
      running = false;
      presented = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      fadeStageCanvas(canvasEl, false);
    }

    function setInView(visible) {
      inView = visible;
      if (!inView && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (inView && running && vehicle) {
        presentBlueprint();
      }
    }

    function onPointerMove(event) {
      var rect = stageEl.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      pointerY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    }

    function onPointerLeave() {
      pointerX = 0;
      pointerY = 0;
    }

    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerleave", onPointerLeave);

    return {
      start: start,
      stop: stop,
      resize: resize,
      setInView: setInView,
      isFailed: function () { return loadFailed; },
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
  var growCanvasEl = document.getElementById("discipline-grow-blueprint-canvas");
  var growFallbackEl = document.getElementById("discipline-grow-fallback");
  var discModeLabel = document.getElementById("disciplines-stage-mode-label");

  var activeDiscipline = "build";

  var discCtrl =
    discStageEl && discCanvasEl
      ? createDisciplinesStage(discStageEl, discCanvasEl, palette)
      : null;

  var growCtrl =
    discStageEl && growCanvasEl
      ? createGrowBlueprint(
          discStageEl,
          growCanvasEl,
          function () {
            return (
              activeDiscipline === "grow" &&
              isDesktopParticleCapable() &&
              document.visibilityState !== "hidden"
            );
          },
          function () {
            setHidden(growFallbackEl, true);
            if (discModeLabel) discModeLabel.textContent = "3D CAD BLUEPRINT";
            fadeStageCanvas(discCanvasEl, false, function () {
              if (activeDiscipline === "grow" && isDesktopParticleCapable() && discCtrl) {
                discCtrl.stop();
              }
            });
          },
          function () {
            if (discCtrl) discCtrl.stop();
            syncDisciplineFallbacks(true);
            if (discModeLabel) discModeLabel.textContent = "2D VECTOR STAGE";
          }
        )
      : null;

  function syncDisciplineFallbacks(showFallback) {
    ["build", "train", "grow"].forEach(function (key) {
      var svg = document.getElementById("discipline-svg-" + key);
      if (!svg) return;
      setHidden(svg, !(showFallback && key === activeDiscipline));
    });

    var showGrowFallback = showFallback && activeDiscipline === "grow";
    setHidden(growFallbackEl, !showGrowFallback);
    if (showGrowFallback && growFallbackEl && !growFallbackEl.hasAttribute("src")) {
      var fallbackSrc = growFallbackEl.getAttribute("data-src");
      if (fallbackSrc) growFallbackEl.setAttribute("src", fallbackSrc);
    }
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
        if (activeDiscipline === "grow" && growCtrl) {
          discCtrl.pause();
          if (growCtrl.isFailed()) {
            syncDisciplineFallbacks(true);
            if (discModeLabel) discModeLabel.textContent = "2D VECTOR STAGE";
          } else {
            syncDisciplineFallbacks(false);
            growCtrl.start();
            if (discModeLabel && growCanvasEl.hasAttribute("hidden")) {
              discModeLabel.textContent = "F1 BLUEPRINT LOADING";
            }
          }
        } else {
          var crossfadeFromGrow = growCanvasEl && !growCanvasEl.hasAttribute("hidden");
          if (growCtrl) growCtrl.stop();
          syncDisciplineFallbacks(false);
          discCtrl.start();
          if (crossfadeFromGrow) {
            fadeStageCanvas(discCanvasEl, true);
          } else {
            discCanvasEl.style.opacity = "1";
            discCanvasEl.style.willChange = "auto";
          }
          if (discModeLabel) discModeLabel.textContent = "3D MATH FIELD";
        }
      } else {
        if (growCtrl) growCtrl.stop();
        discCtrl.stop();
        var showFallback = !isDesktopParticleCapable();
        syncDisciplineFallbacks(showFallback);
        if (discModeLabel && showFallback) discModeLabel.textContent = "2D VECTOR STAGE";
      }
    }
  }

  function setDiscipline(key) {
    activeDiscipline = key;
    if (discCtrl && key !== "grow") discCtrl.setDiscipline(key);
    syncState();
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === discStageEl && discCtrl) {
            discCtrl.setInView(entry.isIntersecting);
            if (growCtrl) growCtrl.setInView(entry.isIntersecting);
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
        if (growCtrl) growCtrl.resize();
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
      if (growCtrl) growCtrl.destroy();
    }
  };
})();
