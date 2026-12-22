import * as THREE from "three";

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================================================================
   Clean Architectural Studio Softbox Environment (Theme-Adaptive)
   Produces realistic porcelain/ceramic & clear glass reflections like an
   industrial design product shoot — zero neon sci-fi glow.
   ============================================================================ */
function createStudioEnvironment(renderer, isDark) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? 0x12151c : 0xe9edf3);

  const addPanel = (color, intensity, w, h, pos) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  addPanel(0xffffff, isDark ? 2.6 : 2.1, 18, 12, [0, 12, 4]);
  addPanel(0xffefe6, isDark ? 2.3 : 1.7, 6, 14, [-12, 3, 3]);
  addPanel(0xf7f5f0, isDark ? 2.0 : 1.6, 6, 12, [12, 4, 4]);
  addPanel(isDark ? 0x2e211b : 0xe8ddd6, 1.2, 20, 20, [0, -10, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function createStudioRenderer(container) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 520, container.clientHeight || 400);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);
  return renderer;
}

function attachVisibilityObserver(container, onVis) {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => { if (entries[0]) onVis(entries[0].isIntersecting); },
    { threshold: 0.05 }
  );
  io.observe(container);
}

function createRoundedCubeGeometry(size = 1.56, radius = 0.36, depth = 1.32) {
  const s = size / 2;
  const r = Math.min(radius, s * 0.48);
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - r * 1.4,
    bevelEnabled: true,
    bevelThickness: r * 0.72,
    bevelSize: r * 0.62,
    bevelSegments: 10,
    curveSegments: 18
  });
  geo.center();
  return geo;
}

function createFaceCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  function draw(mood = "happy", blink = false, t = 0) {
    ctx.clearRect(0, 0, 512, 384);
    const bg = ctx.createLinearGradient(0, 0, 0, 384);
    bg.addColorStop(0, "#311e16");
    bg.addColorStop(1, "#1c100b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 384);

    // Subtle glass top glaze
    const gloss = ctx.createLinearGradient(0, 0, 320, 190);
    gloss.addColorStop(0, "rgba(255,244,236,0.10)");
    gloss.addColorStop(1, "rgba(255,244,236,0)");
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, 512, 190);

    const eyeCol = mood === "coding" ? "#ffd6be" : "#fff4ec";
    ctx.strokeStyle = eyeCol;
    ctx.fillStyle = eyeCol;
    ctx.shadowColor = "#e07a52";
    ctx.shadowBlur = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const eyeY = 178, lx = 176, rx = 336;
    if (blink) {
      ctx.lineWidth = 10;
      [lx, rx].forEach((x) => {
        ctx.beginPath(); ctx.moveTo(x - 30, eyeY); ctx.lineTo(x + 30, eyeY); ctx.stroke();
      });
    } else if (mood === "happy" || mood === "excited") {
      ctx.lineWidth = 13;
      [lx, rx].forEach((x) => {
        ctx.beginPath(); ctx.arc(x, eyeY + 12, 34, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      });
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(256, 226, 22, Math.PI * 0.14, Math.PI * 0.86); ctx.stroke();
    } else if (mood === "coding") {
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(lx + 16, eyeY - 22); ctx.lineTo(lx - 16, eyeY); ctx.lineTo(lx + 16, eyeY + 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx - 16, eyeY - 22); ctx.lineTo(rx + 16, eyeY); ctx.lineTo(rx - 16, eyeY + 22); ctx.stroke();
      if (Math.sin(t * 5) > 0) ctx.fillRect(244, 240, 24, 6);
    } else {
      const look = Math.sin(t * 1.8) * 9;
      ctx.beginPath();
      ctx.arc(lx + look, eyeY - 4, 20, 0, Math.PI * 2);
      ctx.arc(rx + look, eyeY - 4, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    tex.needsUpdate = true;
  }

  draw("happy", false, 0);
  return { tex, draw };
}

/* ============================================================================
   SCENE 1: STUDIO PRODUCT SHOT PUZZLI (Porcelain Ceramic + Clear Glass Ring)
   ============================================================================ */
export function mountHeroPuzzli(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const renderer = createStudioRenderer(el);
  const scene = new THREE.Scene();

  let isDark = document.documentElement.getAttribute("data-theme") === "dark";
  scene.environment = createStudioEnvironment(renderer, isDark);

  const camera = new THREE.PerspectiveCamera(32, (el.clientWidth || 520) / (el.clientHeight || 400), 0.1, 100);
  camera.position.set(0, 0.28, 5.1);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3.5, 5.5, 4.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffefe5, 1.1);
  fillLight.position.set(-4.0, 2.0, 2.5);
  scene.add(fillLight);

  const root = new THREE.Group();
  scene.add(root);

  // Ceramic Pearl Monolith
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8f6f4,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.2
  });
  const bodyMesh = new THREE.Mesh(createRoundedCubeGeometry(1.56, 0.36, 1.3), ceramicMat);
  root.add(bodyMesh);

  // Warm Obsidian Glass Faceplate
  const face = createFaceCanvas();
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: face.tex,
    emissive: 0xd97757,
    emissiveMap: face.tex,
    emissiveIntensity: 0.48,
    roughness: 0.08,
    clearcoat: 1.0
  });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.84), screenMat);
  screenPlane.position.set(0, 0.02, 0.67);
  root.add(screenPlane);

  // Signature Terracotta Ceramic Puzzle Crest (matching desktop app mascot)
  const crestMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9835b,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06
  });
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 0.95, 0);
  const crestBase = new THREE.Mesh(createRoundedCubeGeometry(0.4, 0.11, 0.22), crestMat);
  const crestKnob = new THREE.Mesh(new THREE.SphereGeometry(0.135, 28, 28), crestMat);
  crestKnob.position.set(0, 0.21, 0);
  crestGroup.add(crestBase, crestKnob);
  root.add(crestGroup);

  // Clean Translucent Pedestal Ring (Subtle hardware detail)
  const pedestalMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2e7e1,
    transmission: 0.82,
    roughness: 0.15,
    ior: 1.48,
    thickness: 0.4,
    clearcoat: 0.8
  });
  const pedestal = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.024, 20, 96), pedestalMat);
  pedestal.rotation.x = Math.PI * 0.5;
  pedestal.position.y = -1.04;
  scene.add(pedestal);

  // Soft Ground Shadow Disc
  const shadowGeo = new THREE.CircleGeometry(0.95, 48);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x101828,
    transparent: true,
    opacity: isDark ? 0.35 : 0.11
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI * 0.5;
  shadowDisc.position.y = -1.05;
  scene.add(shadowDisc);

  window.addEventListener("puzzli:themechange", (e) => {
    isDark = e.detail && e.detail.theme === "dark";
    scene.environment = createStudioEnvironment(renderer, isDark);
    shadowMat.opacity = isDark ? 0.35 : 0.11;
  });

  let mood = "happy", targetX = 0, targetY = 0, curX = 0, curY = 0;
  let hopActive = false, hopElapsed = 0, hopDir = 1, autoHopCooldown = 0;
  let switchPop = 0, blinkTimer = 0, visible = true;

  function triggerJump() {
    hopActive = true;
    hopElapsed = 0;
    hopDir = -hopDir;
  }

  attachVisibilityObserver(el, (v) => (visible = v));
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  el.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });
  el.addEventListener("click", triggerJump);

  document.querySelectorAll("[data-puzzli-mood]").forEach((btn) => {
    btn.addEventListener("click", () => {
      mood = btn.getAttribute("data-puzzli-mood") || "happy";
      document.querySelectorAll("[data-puzzli-mood]").forEach((b) => b.classList.toggle("active", b === btn));
      switchPop = 1.0;
      face.draw(mood, false, performance.now() * 0.001);
      if (mood === "excited") {
        autoHopCooldown = 0;
        triggerJump();
      }
    });
  });

  new ResizeObserver(() => {
    const w = el.clientWidth || 520, h = el.clientHeight || 400;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }).observe(el);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    switchPop = Math.max(0, switchPop - dt * 3.8);

    // Mood-specific continuous 60fps choreography
    let moodX = 0, moodY = 0, moodRotX = 0, moodRotY = 0, moodRotZ = 0, moodScaleY = 1, moodScaleXZ = 1;
    let crestSpeed = 0.9, ringScale = 1;

    if (mood === "happy") {
      moodY = Math.sin(t * 2.2) * 0.08;
      moodRotZ = Math.sin(t * 2.2) * 0.09;
      moodRotY = Math.sin(t * 1.1) * 0.14;
      moodScaleY = 1 + Math.sin(t * 2.2) * 0.02;
      moodScaleXZ = 1 - Math.sin(t * 2.2) * 0.012;
      crestSpeed = 1.1;
    } else if (mood === "coding") {
      const beat = Math.abs(Math.sin(t * 5.2));
      moodY = -0.02 + beat * 0.055;
      moodRotX = 0.08 + Math.sin(t * 10.4) * 0.035;
      moodRotZ = Math.sin(t * 2.6) * 0.05;
      moodScaleY = 1 - beat * 0.025;
      moodScaleXZ = 1 + beat * 0.018;
      crestSpeed = 2.8;
      ringScale = 1 + Math.sin(t * 5.2) * 0.02;
    } else if (mood === "thinking") {
      moodY = 0.14 + Math.sin(t * 1.45) * 0.09;
      moodX = Math.sin(t * 1.05) * 0.14;
      moodRotZ = Math.sin(t * 0.95) * 0.13;
      moodRotY = Math.sin(t * 1.3) * 0.24;
      crestSpeed = 0.55;
      ringScale = 1.03 + Math.sin(t * 2.4) * 0.045;
    } else if (mood === "excited") {
      moodY = Math.sin(t * 3.4) * 0.05;
      moodRotZ = Math.sin(t * 3.4) * 0.06;
      crestSpeed = 2.2;
      if (!hopActive) {
        autoHopCooldown += dt;
        if (autoHopCooldown >= 0.85) {
          autoHopCooldown = 0;
          triggerJump();
        }
      }
    }

    // 4-phase Pixar Squash & Stretch Jump (0.84s smooth physics)
    let hopY = 0, hopRotZ = 0, hopScaleY = 1, hopScaleXZ = 1;
    if (hopActive) {
      hopElapsed += dt;
      const p = hopElapsed / 0.84;
      if (p >= 1) {
        hopActive = false;
      } else if (p < 0.16) {
        // Phase 1: Anticipation crouch
        const u = Math.sin((p / 0.16) * Math.PI * 0.5);
        hopY = -0.09 * u;
        hopScaleY = 1 - 0.14 * u;
        hopScaleXZ = 1 + 0.11 * u;
      } else if (p < 0.58) {
        // Phase 2: Parabolic launch & apex float
        const u = (p - 0.16) / 0.42;
        const arc = Math.sin(u * Math.PI);
        hopY = -0.09 * (1 - u) + arc * 0.72;
        const stretch = Math.sin(u * Math.PI * 2) * 0.13 * (1 - u * 0.35);
        hopScaleY = 1 + Math.max(-0.04, stretch);
        hopScaleXZ = 1 - Math.max(-0.04, stretch) * 0.65;
        hopRotZ = Math.sin(u * Math.PI) * 0.16 * hopDir;
        ringScale = 1 + arc * 0.08;
      } else if (p < 0.76) {
        // Phase 3: Cushioned landing squash
        const u = (p - 0.58) / 0.18;
        const sq = Math.sin(u * Math.PI);
        hopY = -0.08 * sq;
        hopScaleY = 1 - 0.16 * sq;
        hopScaleXZ = 1 + 0.13 * sq;
        ringScale = 1 + sq * 0.12;
      } else {
        // Phase 4: Damped spring settle
        const u = (p - 0.76) / 0.24;
        const damp = Math.exp(-u * 4.2) * Math.sin(u * Math.PI * 2.2);
        hopY = Math.max(0, damp * 0.12);
        hopScaleY = 1 + damp * 0.06;
        hopScaleXZ = 1 - damp * 0.045;
      }
    }

    // Smooth pose-switch elastic pop
    const popWave = switchPop > 0 ? Math.sin(switchPop * Math.PI) * 0.07 : 0;

    root.position.x = moodX;
    root.position.y = moodY + hopY + 0.06;
    root.rotation.y = curX * 0.38 + moodRotY;
    root.rotation.x = curY * 0.2 + moodRotX;
    root.rotation.z = moodRotZ + hopRotZ;

    const finalSY = moodScaleY * hopScaleY * (1 + popWave);
    const finalSXZ = moodScaleXZ * hopScaleXZ * (1 - popWave * 0.55);
    root.scale.set(finalSXZ, finalSY, finalSXZ);
    crestGroup.rotation.y = Math.sin(t * crestSpeed) * 0.32;
    pedestal.scale.set(ringScale, ringScale, 1);

    const s = Math.max(0.55, 1 - (moodY + hopY) * 0.42);
    shadowDisc.scale.set(s, s, 1);

    blinkTimer += dt;
    const blink = blinkTimer > 3.8 && blinkTimer < 3.93;
    if (blinkTimer > 4.0) blinkTimer = 0;
    if (blink || mood === "thinking" || mood === "coding") face.draw(mood, blink, t);

    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================================
   SCENE 2: DEVELOPER MODE STUDIO TRANSFORM (Features Page)
   ============================================================================ */
export function mountDevMode3D(containerId, toggleId) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const renderer = createStudioRenderer(el);
  const scene = new THREE.Scene();
  let isDark = document.documentElement.getAttribute("data-theme") === "dark";
  scene.environment = createStudioEnvironment(renderer, isDark);

  const camera = new THREE.PerspectiveCamera(34, (el.clientWidth || 520) / (el.clientHeight || 300), 0.1, 100);
  camera.position.set(0, 0.18, 5.2);

  scene.add(new THREE.DirectionalLight(0xffffff, 2.2).translateX(2).translateY(4).translateZ(4));

  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xf7f8fb, roughness: 0.16, clearcoat: 0.9 });
  const core = new THREE.Mesh(createRoundedCubeGeometry(1.32, 0.32, 1.12), ceramic);
  scene.add(core);

  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0xc85a32,
    transmission: 0.78,
    roughness: 0.08,
    ior: 1.5,
    thickness: 0.5,
    clearcoat: 1.0
  });
  const visor = new THREE.Mesh(createRoundedCubeGeometry(1.38, 0.14, 0.2), visorMat);
  visor.scale.set(1, 0.34, 1);
  visor.position.set(0, 0.16, 0.63);
  scene.add(visor);

  window.addEventListener("puzzli:themechange", (e) => {
    isDark = e.detail && e.detail.theme === "dark";
    scene.environment = createStudioEnvironment(renderer, isDark);
  });

  const toggle = document.getElementById(toggleId);
  let devOn = toggle ? toggle.checked : true;
  let mixVal = devOn ? 1 : 0;
  let visible = true;
  attachVisibilityObserver(el, (v) => (visible = v));
  if (toggle) toggle.addEventListener("change", () => { devOn = toggle.checked; });

  new ResizeObserver(() => {
    const w = el.clientWidth || 520, h = el.clientHeight || 300;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }).observe(el);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const t = clock.getElapsedTime();
    mixVal += ((devOn ? 1 : 0) - mixVal) * 0.08;
    core.rotation.y = Math.sin(t * 0.65) * 0.28;
    core.position.y = Math.sin(t * 1.4) * 0.07;
    visor.position.y = 0.16 + (1 - mixVal) * 1.05;
    visor.visible = mixVal > 0.04;
    visor.rotation.y = core.rotation.y;
    renderer.render(scene, camera);
  }
  animate();
}
