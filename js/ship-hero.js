const stage = document.getElementById("hero-dot-stage");
const slot = stage?.querySelector(".dot-stage-slot--hero");
const canvas = document.getElementById("hero-particle-canvas");
const fallback = document.querySelector(".hero-ship-fallback");
const modeLabel = document.getElementById("hero-stage-mode-label");

if (stage && slot && canvas && fallback) {
  const root = document.documentElement;
  const desktopQuery = window.matchMedia("(min-width: 768px)");
  const coarseQuery = window.matchMedia("(pointer: coarse)");
  const finePointerQuery = window.matchMedia("(pointer: fine)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Tweak SHIP_YAW or SIDE_VIEW_OFFSET if the broadside faces the wrong way.
  const SHIP_YAW = 0.24;
  const SIDE_VIEW_OFFSET = 0.22;
  const CAMERA_YAW = SHIP_YAW + SIDE_VIEW_OFFSET;
  const CAMERA_ELEVATION = 0.075;
  const CAMERA_FOV = 34;
  const TARGET_WIDTH_FILL = 0.85;
  const TARGET_HEIGHT_FILL = 0.9;
  const CAMERA_FRAME_TIGHTENING = 1.3;
  const TARGET_SHIP_HEIGHT = 3.8;
  const POINTER_YAW_LIMIT = 0.26;
  const POINTER_PITCH_LIMIT = 0.14;
  const POINTER_EASING = 8;
  const OCEAN_BOB_HEIGHT = 0.035;
  const OCEAN_PITCH = 0.012;
  const OCEAN_ROLL = 0.008;

  let THREE = null;
  let GLTFLoader = null;
  let DRACOLoader = null;
  let dracoLoader = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let shipRoot = null;
  let shipBounds = null;
  let sunRayGroup = null;
  let sunRayGeometry = null;
  let sunRayMeshes = [];
  let sunRaySourceDirection = null;
  let rafId = 0;
  let lastFrameTime = 0;
  let renderWidth = 0;
  let renderHeight = 0;
  let renderDpr = 0;
  let loading = false;
  let failed = false;
  let inView = true;
  let pointerX = 0;
  let pointerY = 0;
  let pointerYaw = 0;
  let pointerPitch = 0;
  let pointerTrackingAttached = false;
  let cameraDistance = 0;
  let intersectionObserver = null;
  let resizeObserver = null;
  let activeModelRequest = null;
  let loadGeneration = 0;
  let cachedModelData = null;
  let cachedGltf = null;
  let webglAvailable = null;
  let lastDeviceEligible = null;

  function setModelStatus(status) {
    root.setAttribute("data-ship-model-status", status);
  }

  function publishDeviceEligibility(eligible) {
    const webgl = hasWebGLSupport();
    const nextWebgl = String(webgl);
    const nextEligible = String(eligible);
    const changed =
      root.getAttribute("data-ship-webgl") !== nextWebgl ||
      root.getAttribute("data-ship-eligible") !== nextEligible;

    root.setAttribute("data-ship-webgl", nextWebgl);
    root.setAttribute("data-ship-eligible", nextEligible);

    if (changed) {
      document.dispatchEvent(
        new CustomEvent("shipcapabilitychange", {
          detail: { webgl, eligible }
        })
      );
    }
  }

  function isViewportPointerEligible() {
    return (
      desktopQuery.matches &&
      finePointerQuery.matches &&
      !coarseQuery.matches
    );
  }

  function setHidden(element, hide) {
    if (hide) {
      element.setAttribute("hidden", "");
    } else {
      element.removeAttribute("hidden");
    }
  }

  function hasWebGLSupport() {
    if (webglAvailable !== null) return webglAvailable;
    if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
      webglAvailable = false;
      return webglAvailable;
    }

    const testCanvas = document.createElement("canvas");
    try {
      const context =
        testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: true }) ||
        testCanvas.getContext("experimental-webgl", { failIfMajorPerformanceCaveat: true });
      webglAvailable = Boolean(context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch (error) {
      webglAvailable = false;
    }
    return webglAvailable;
  }

  function isDeviceEligible() {
    return isViewportPointerEligible() && hasWebGLSupport();
  }

  function canAnimate() {
    return (
      document.documentElement.getAttribute("data-motion") === "on" &&
      !reducedMotionQuery.matches
    );
  }

  function canRender() {
    return isDeviceEligible() && renderer && scene && camera && shipRoot && inView && !document.hidden;
  }

  function showFallback() {
    const fallbackSrc = fallback.getAttribute("data-src");
    if (fallbackSrc && !fallback.getAttribute("src")) {
      fallback.setAttribute("src", fallbackSrc);
    }
    setHidden(canvas, true);
    setHidden(fallback, false);
    if (modeLabel) modeLabel.textContent = "3D SHIP PREVIEW";
  }

  function pauseRenderer() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (activeModelRequest) {
      loadGeneration += 1;
      activeModelRequest.abort();
      activeModelRequest = null;
      loading = false;
    }
    showFallback();
  }

  function disposeRenderer() {
    loadGeneration += 1;
    if (activeModelRequest && typeof activeModelRequest.abort === "function") {
      activeModelRequest.abort();
    }
    activeModelRequest = null;
    loading = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    disposeSunRays();
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
    scene = null;
    camera = null;
    shipRoot = null;
    shipBounds = null;
    renderWidth = 0;
    renderHeight = 0;
    renderDpr = 0;
  }

  function readTokenColor(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function createScene() {
    scene = new THREE.Scene();
    scene.background = null;

    const skyLight = new THREE.HemisphereLight(
      readTokenColor("--accent-gold"),
      readTokenColor("--bg-dark"),
      1.65
    );
    scene.add(skyLight);

    const rimLight = new THREE.DirectionalLight(readTokenColor("--accent-gold"), 5.1);
    rimLight.position.set(-5.8, 6.2, -6.4);
    scene.add(rimLight);
    sunRaySourceDirection = rimLight.position.clone().normalize();

    const fillLight = new THREE.DirectionalLight(readTokenColor("--bg-surface"), 1.7);
    fillLight.position.set(4.5, 2.6, 6);
    scene.add(fillLight);

    camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
    sunRayGroup = new THREE.Group();
    scene.add(sunRayGroup);
  }

  function disposeSunRays() {
    sunRayMeshes.forEach((mesh) => mesh.material.dispose());
    sunRayMeshes = [];
    if (sunRayGeometry) {
      sunRayGeometry.dispose();
      sunRayGeometry = null;
    }
    if (sunRayGroup) {
      sunRayGroup.removeFromParent();
      sunRayGroup = null;
    }
    sunRaySourceDirection = null;
  }

  function createSunRays() {
    if (!scene || !sunRayGroup || !sunRaySourceDirection || sunRayMeshes.length) return;

    const viewDirection = new THREE.Vector3(
      Math.sin(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION),
      Math.sin(CAMERA_ELEVATION),
      Math.cos(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION)
    );
    const towardShip = sunRaySourceDirection.clone().negate();
    const beamAxis = towardShip
      .addScaledVector(viewDirection, -towardShip.dot(viewDirection))
      .normalize();
    const planeNormal = viewDirection
      .clone()
      .addScaledVector(beamAxis, -viewDirection.dot(beamAxis))
      .normalize();
    const sideAxis = beamAxis.clone().cross(planeNormal).normalize();
    const basis = new THREE.Matrix4().makeBasis(sideAxis, beamAxis, planeNormal);
    const orientation = new THREE.Quaternion().setFromRotationMatrix(basis);
    const goldColor = new THREE.Color(readTokenColor("--accent-gold"));
    const amberColor = new THREE.Color(readTokenColor("--accent-amber"));
    const vertexShader = `
      varying vec2 vUv;
      varying vec4 vClipPosition;
      void main() {
        vUv = uv;
        vClipPosition = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = vClipPosition;
      }
    `;
    const fragmentShader = `
      uniform vec3 uGoldColor;
      uniform vec3 uAmberColor;
      uniform float uOpacity;
      uniform float uHalfWidth;
      varying vec2 vUv;
      varying vec4 vClipPosition;

      void main() {
        vec2 screenUv = (vClipPosition.xy / vClipPosition.w) * 0.5 + 0.5;
        float edgeX = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
        float edgeY = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
        float screenFadeX = smoothstep(0.03, 0.16, screenUv.x) *
          (1.0 - smoothstep(0.84, 0.97, screenUv.x));
        float screenFadeTop = 1.0 - smoothstep(0.78, 0.95, screenUv.y);
        float sourceFade = smoothstep(0.0, 0.2, vUv.y);
        float distanceFade = 1.0 - smoothstep(0.58, 0.94, vUv.y);
        float lateral = exp(-pow((vUv.x - 0.5) / uHalfWidth, 2.0) * 1.4);
        float softShoulder = exp(-pow((vUv.x - 0.5) / (uHalfWidth * 2.4), 2.0));
        float alpha = uOpacity * edgeX * edgeY * screenFadeX * screenFadeTop *
          sourceFade * distanceFade * (0.82 * lateral + 0.12 * softShoulder);
        float warmShift = smoothstep(0.0, 1.0, vUv.y) * 0.16;
        vec3 rayColor = mix(uGoldColor, uAmberColor, warmShift);
        gl_FragColor = vec4(rayColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `;
    const raySpecs = [
      { opacity: 0.11, distance: 0.38, lateral: -0.26, width: 0.58, height: 0.78, halfWidth: 0.17 },
      { opacity: 0.22, distance: 0.56, lateral: -0.08, width: 0.78, height: 0.9, halfWidth: 0.18 },
      { opacity: 0.18, distance: 0.7, lateral: 0.12, width: 0.72, height: 0.86, halfWidth: 0.18 },
      { opacity: 0.15, distance: 0.84, lateral: 0.32, width: 0.66, height: 0.8, halfWidth: 0.17 }
    ];

    sunRayGeometry = new THREE.PlaneGeometry(1, 1);
    raySpecs.forEach((spec) => {
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uGoldColor: { value: goldColor.clone() },
          uAmberColor: { value: amberColor.clone() },
          uOpacity: { value: spec.opacity },
          uHalfWidth: { value: spec.halfWidth }
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        toneMapped: false
      });
      const ray = new THREE.Mesh(sunRayGeometry, material);
      ray.quaternion.copy(orientation);
      ray.userData = spec;
      sunRayGroup.add(ray);
      sunRayMeshes.push(ray);
    });

    layoutSunRays();
  }

  function layoutSunRays() {
    if (!sunRayGroup || !sunRayMeshes.length || !camera || !renderWidth || !renderHeight) return;

    const viewDirection = new THREE.Vector3(
      Math.sin(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION),
      Math.sin(CAMERA_ELEVATION),
      Math.cos(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION)
    );
    const towardShip = sunRaySourceDirection.clone().negate();
    const beamAxis = towardShip
      .addScaledVector(viewDirection, -towardShip.dot(viewDirection))
      .normalize();
    const planeNormal = viewDirection
      .clone()
      .addScaledVector(beamAxis, -viewDirection.dot(beamAxis))
      .normalize();
    const sideAxis = beamAxis.clone().cross(planeNormal).normalize();
    const basis = new THREE.Matrix4().makeBasis(sideAxis, beamAxis, planeNormal);
    const orientation = new THREE.Quaternion().setFromRotationMatrix(basis);
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);

    sunRayMeshes.forEach((ray) => {
      const spec = ray.userData;
      const sourceDistance = TARGET_SHIP_HEIGHT * spec.distance;
      const frameCenter = sunRaySourceDirection
        .clone()
        .multiplyScalar(sourceDistance);
      const cameraDepth = cameraDistance - frameCenter.dot(viewDirection);
      const frameHeight = 2 * Math.tan(verticalFov / 2) * cameraDepth;
      const frameWidth = frameHeight * camera.aspect;
      frameCenter.addScaledVector(sideAxis, spec.lateral * frameWidth);
      ray.position.copy(frameCenter);
      ray.quaternion.copy(orientation);
      ray.scale.set(frameWidth * spec.width, frameHeight * spec.height, 1);
    });
  }

  function setCameraPosition(yaw, pitch) {
    camera.position.set(
      cameraDistance * Math.sin(yaw) * Math.cos(pitch),
      cameraDistance * Math.sin(pitch),
      cameraDistance * Math.cos(yaw) * Math.cos(pitch)
    );
    camera.lookAt(0, 0, 0);
  }

  function fitCamera() {
    if (!camera || !shipBounds || !renderWidth || !renderHeight) return;
    const aspect = renderWidth / renderHeight;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const verticalFov = THREE.MathUtils.degToRad(CAMERA_FOV);
    const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
    const right = new THREE.Vector3(Math.cos(CAMERA_YAW), 0, -Math.sin(CAMERA_YAW));
    const up = new THREE.Vector3(
      -Math.sin(CAMERA_YAW) * Math.sin(CAMERA_ELEVATION),
      Math.cos(CAMERA_ELEVATION),
      -Math.cos(CAMERA_YAW) * Math.sin(CAMERA_ELEVATION)
    );
    const forward = new THREE.Vector3(
      Math.sin(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION),
      Math.sin(CAMERA_ELEVATION),
      Math.cos(CAMERA_YAW) * Math.cos(CAMERA_ELEVATION)
    );
    const min = shipBounds.min;
    const max = shipBounds.max;
    let distanceForWidth = 0;
    let distanceForHeight = 0;

    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) {
          const corner = new THREE.Vector3(x, y, z);
          const depth = corner.dot(forward);
          distanceForWidth = Math.max(
            distanceForWidth,
            depth + Math.abs(corner.dot(right)) / (Math.tan(horizontalFov / 2) * TARGET_WIDTH_FILL)
          );
          distanceForHeight = Math.max(
            distanceForHeight,
            depth + Math.abs(corner.dot(up)) / (Math.tan(verticalFov / 2) * TARGET_HEIGHT_FILL)
          );
        }
      }
    }

    cameraDistance = Math.max(
      0.1,
      Math.max(distanceForWidth, distanceForHeight, 0.1) / CAMERA_FRAME_TIGHTENING
    );
    setCameraPosition(CAMERA_YAW, CAMERA_ELEVATION);
    layoutSunRays();
  }

  function resizeRenderer() {
    if (!renderer) return;
    const rect = slot.getBoundingClientRect();
    const nextWidth = Math.round(rect.width);
    const nextHeight = Math.round(rect.height);
    if (nextWidth < 2 || nextHeight < 2) return;

    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (nextWidth === renderWidth && nextHeight === renderHeight && nextDpr === renderDpr) {
      return;
    }

    renderWidth = nextWidth;
    renderHeight = nextHeight;
    renderDpr = nextDpr;
    renderer.setPixelRatio(renderDpr);
    renderer.setSize(renderWidth, renderHeight, false);
    fitCamera();

    if (canRender() && !canAnimate()) renderStaticFrame();
  }

  function renderStaticFrame() {
    if (!canRender()) return;
    shipRoot.position.y = 0;
    shipRoot.rotation.set(pointerPitch, SHIP_YAW + pointerYaw, 0);
    renderer.render(scene, camera);
  }

  function stopAnimation(renderStatic) {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (renderStatic) renderStaticFrame();
  }

  function animate(now) {
    rafId = 0;
    if (!canRender()) return;

    const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 1 / 60;
    lastFrameTime = now;
    const time = now / 1000;
    const ease = 1 - Math.exp(-POINTER_EASING * dt);
    const targetYaw = pointerX * POINTER_YAW_LIMIT;
    const targetPitch = -pointerY * POINTER_PITCH_LIMIT;
    pointerYaw += (targetYaw - pointerYaw) * ease;
    pointerPitch += (targetPitch - pointerPitch) * ease;

    if (Math.abs(targetYaw - pointerYaw) < 0.0005) pointerYaw = targetYaw;
    if (Math.abs(targetPitch - pointerPitch) < 0.0005) pointerPitch = targetPitch;

    const motionOn = canAnimate();
    shipRoot.position.y = motionOn ? Math.sin(time * 0.8) * OCEAN_BOB_HEIGHT : 0;
    shipRoot.rotation.set(
      pointerPitch + (motionOn ? Math.sin(time * 0.62) * OCEAN_PITCH : 0),
      SHIP_YAW + pointerYaw,
      motionOn ? Math.sin(time * 0.46) * OCEAN_ROLL : 0
    );
    renderer.render(scene, camera);

    const pointerSettled =
      pointerYaw === targetYaw && pointerPitch === targetPitch;
    if (motionOn || !pointerSettled) {
      rafId = window.requestAnimationFrame(animate);
    } else {
      lastFrameTime = 0;
    }
  }

  function syncMotionState() {
    if (!canRender()) {
      stopAnimation(false);
      return;
    }
    const pointerPending =
      Math.abs(pointerX * POINTER_YAW_LIMIT - pointerYaw) >= 0.0005 ||
      Math.abs(-pointerY * POINTER_PITCH_LIMIT - pointerPitch) >= 0.0005;
    if (canAnimate() || pointerPending) {
      if (!rafId) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(animate);
      }
    } else {
      stopAnimation(false);
      renderStaticFrame();
    }
  }

  function onPointerMove(event) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = Math.min(1, Math.max(-1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    pointerY = Math.min(1, Math.max(-1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    syncMotionState();
  }

  function onPointerLeave() {
    pointerX = 0;
    pointerY = 0;
    syncMotionState();
  }

  function updatePointerTracking() {
    const shouldAttach = isDeviceEligible() && !reducedMotionQuery.matches;
    if (shouldAttach === pointerTrackingAttached) return;

    if (shouldAttach) {
      stage.addEventListener("pointermove", onPointerMove);
      stage.addEventListener("pointerleave", onPointerLeave);
    } else {
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      pointerX = 0;
      pointerY = 0;
      pointerYaw = 0;
      pointerPitch = 0;
    }
    pointerTrackingAttached = shouldAttach;
  }

  function setupRenderer() {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (error) {
      failed = true;
      webglAvailable = false;
      publishDeviceEligibility(false);
      setModelStatus("error");
      showFallback();
      return false;
    }

    renderer.setClearColor(new THREE.Color(readTokenColor("--bg-dark")), 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    createScene();
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(resizeRenderer);
      resizeObserver.observe(slot);
    }
    resizeRenderer();
    return true;
  }

  function frameLoaded(gltf) {
    if (!renderer) return;
    if (!isDeviceEligible()) {
      cachedGltf = gltf;
      return;
    }

    const model = gltf.scene;
    const modelFrame = new THREE.Group();
    modelFrame.add(model);
    const initialBounds = new THREE.Box3().setFromObject(modelFrame);
    if (initialBounds.isEmpty()) {
      onLoadError();
      return;
    }

    const center = initialBounds.getCenter(new THREE.Vector3());
    modelFrame.position.sub(center);

    shipRoot = new THREE.Group();
    shipRoot.rotation.y = SHIP_YAW;
    shipRoot.add(modelFrame);
    scene.add(shipRoot);

    const rotatedBounds = new THREE.Box3().setFromObject(shipRoot);
    const rotatedSize = rotatedBounds.getSize(new THREE.Vector3());
    const modelHeight = rotatedSize.y;
    if (!Number.isFinite(modelHeight) || modelHeight <= 0) {
      onLoadError();
      return;
    }

    shipRoot.scale.setScalar(TARGET_SHIP_HEIGHT / modelHeight);
    shipBounds = new THREE.Box3().setFromObject(shipRoot);
    fitCamera();
    createSunRays();

    setHidden(canvas, false);
    setHidden(fallback, true);
    if (modeLabel) modeLabel.textContent = "3D SHIP MODEL";
    setModelStatus("loaded");

    syncMotionState();
  }

  function onLoadError() {
    loading = false;
    failed = true;
    setModelStatus("error");
    disposeRenderer();
    showFallback();
  }

  function parseModelData(modelData, generation) {
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    const modelDirectory = new URL("./assets/models/", document.baseURI).href;
    loader.parse(
      modelData,
      modelDirectory,
      (gltf) => {
        if (generation !== loadGeneration) return;
        cachedGltf = gltf;
        cachedModelData = null;
        loading = false;
        if (isDeviceEligible()) {
          frameLoaded(gltf);
        } else {
          setModelStatus("skipped");
        }
      },
      (error) => {
        if (generation !== loadGeneration) return;
        onLoadError(error);
      }
    );
  }

  function initialize() {
    if (!isDeviceEligible() || failed) return;
    if (renderer && shipRoot) {
      setHidden(canvas, false);
      setHidden(fallback, true);
      if (modeLabel) modeLabel.textContent = "3D SHIP MODEL";
      setModelStatus("loaded");
      syncMotionState();
      return;
    }
    if (loading) return;

    loading = true;
    setModelStatus("loading");
    const generation = ++loadGeneration;

    Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/loaders/DRACOLoader.js")
    ]).then(([threeModule, loaderModule, dracoModule]) => {
      if (generation !== loadGeneration) return;
      if (!isDeviceEligible()) {
        loading = false;
        setModelStatus("skipped");
        return;
      }

      THREE = threeModule;
      GLTFLoader = loaderModule.GLTFLoader;
      DRACOLoader = dracoModule.DRACOLoader;
      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/libs/draco/");
      if (!renderer && !setupRenderer()) {
        loading = false;
        return;
      }

      if (cachedGltf) {
        loading = false;
        frameLoaded(cachedGltf);
        return;
      }
      if (cachedModelData) {
        parseModelData(cachedModelData, generation);
        return;
      }

      const controller = new AbortController();
      activeModelRequest = controller;
      fetch("./assets/models/the_black_pearl.glb", { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`Ship model request failed: ${response.status}`);
          return response.arrayBuffer();
        })
        .then((modelData) => {
          if (generation !== loadGeneration) return;
          activeModelRequest = null;
          cachedModelData = modelData;
          parseModelData(modelData, generation);
        })
        .catch((error) => {
          if (generation !== loadGeneration) return;
          activeModelRequest = null;
          if (error?.name === "AbortError") {
            loading = false;
            setModelStatus("skipped");
            return;
          }
          onLoadError(error);
        });
    }).catch((error) => {
      if (generation !== loadGeneration) return;
      onLoadError(error);
    });
  }

  function syncDeviceState() {
    const eligible = isDeviceEligible();
    publishDeviceEligibility(eligible);
    updatePointerTracking();

    if (eligible) {
      lastDeviceEligible = true;
      initialize();
      syncMotionState();
      return;
    }

    if (lastDeviceEligible !== false || activeModelRequest) {
      pauseRenderer();
    }
    lastDeviceEligible = false;
    if (!failed) setModelStatus("skipped");
    showFallback();
  }

  if ("IntersectionObserver" in window) {
    intersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries[0];
      inView = Boolean(entry?.isIntersecting);
      if (inView) {
        syncMotionState();
      } else {
        stopAnimation(false);
      }
    }, { threshold: 0.05 });
    intersectionObserver.observe(stage);
  }

  document.addEventListener("visibilitychange", syncMotionState);
  const motionObserver = new MutationObserver(syncMotionState);
  motionObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"]
  });

  [desktopQuery, coarseQuery, finePointerQuery, reducedMotionQuery].forEach((query) => {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", syncDeviceState);
    } else if (typeof query.addListener === "function") {
      query.addListener(syncDeviceState);
    }
  });

  window.addEventListener("resize", syncDeviceState, { passive: true });

  syncDeviceState();
}
