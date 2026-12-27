import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { aiLifecycleStages } from '../../data/aiLifecycle';

const OVERVIEW_CAM = {
  pos: new THREE.Vector3(0, 5.4, 9.8),
  look: new THREE.Vector3(0, 0.35, 0),
};

const LAUNCH_CAM = {
  pos: new THREE.Vector3(0, 9.6, 12.2),
  look: new THREE.Vector3(0, 1.4, -1.2),
};

function computeFactoryScrollCamera(p) {
  const n = aiLifecycleStages.length;
  const startP = 0.12;
  const endP = 0.88;

  if (p < startP) {
    const t = THREE.MathUtils.smoothstep(p / startP, 0, 1);
    const s0 = aiLifecycleStages[0];
    return {
      pos: OVERVIEW_CAM.pos.clone().lerp(new THREE.Vector3(...s0.cameraPos), t),
      look: OVERVIEW_CAM.look.clone().lerp(new THREE.Vector3(s0.lookAt[0], 0.55, s0.lookAt[2]), t),
      phase: t < 0.45 ? 'overview' : 'station',
      activeIndex: 0,
    };
  }

  if (p >= endP) {
    const t = THREE.MathUtils.smoothstep((p - endP) / (1 - endP), 0, 1);
    const sLast = aiLifecycleStages[n - 1];
    const pos = new THREE.Vector3(...sLast.cameraPos).lerp(LAUNCH_CAM.pos, t);
    const look = new THREE.Vector3(sLast.lookAt[0], 0.55, sLast.lookAt[2]).lerp(LAUNCH_CAM.look, t);
    return {
      pos,
      look,
      phase: t > 0.28 ? 'launch' : 'station',
      activeIndex: n - 1,
    };
  }

  const span = (endP - startP) / n;
  const localF = (p - startP) / span;
  const idx = Math.min(Math.floor(localF), n - 1);
  const within = localF - idx;
  const holdFrac = 0.64;

  const cur = aiLifecycleStages[idx];
  const curPos = new THREE.Vector3(...cur.cameraPos);
  const curLook = new THREE.Vector3(cur.lookAt[0], 0.55, cur.lookAt[2]);

  if (idx === n - 1 || within <= holdFrac) {
    return { pos: curPos, look: curLook, phase: 'station', activeIndex: idx };
  }

  const next = aiLifecycleStages[idx + 1];
  const nextPos = new THREE.Vector3(...next.cameraPos);
  const nextLook = new THREE.Vector3(next.lookAt[0], 0.55, next.lookAt[2]);
  const t = THREE.MathUtils.smoothstep((within - holdFrac) / (1 - holdFrac), 0, 1);
  const pos = curPos.lerp(nextPos, t);
  pos.y += Math.sin(t * Math.PI) * 0.75;
  const look = curLook.lerp(nextLook, t);

  return {
    pos,
    look,
    phase: 'station',
    activeIndex: t > 0.55 ? idx + 1 : idx,
  };
}

// ─── CUSTOM GLSL INFINITE RADIAL-FADE SCI-FI CAD FLOOR ──────────────────────
const FLOOR_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FLOOR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  uniform vec2 uActivePos;
  uniform vec3 uActiveColor;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    // Anti-aliased micro & macro CAD grid
    vec2 minorCoord = p * 2.0;
    vec2 minorD = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), vec2(0.0001));
    float minorLine = (1.0 - min(min(minorD.x, minorD.y), 1.0)) * 0.22;

    vec2 majorCoord = p * 0.5;
    vec2 majorD = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), vec2(0.0001));
    float majorLine = (1.0 - min(min(majorD.x, majorD.y), 1.0)) * 0.55;

    // Precision crosshair ticks at major intersections
    vec2 cell = fract(p * 0.5 + 0.5) - 0.5;
    float crossX = smoothstep(0.025, 0.0, abs(cell.y)) * smoothstep(0.11, 0.0, abs(cell.x));
    float crossY = smoothstep(0.025, 0.0, abs(cell.x)) * smoothstep(0.11, 0.0, abs(cell.y));
    float crosshair = clamp(crossX + crossY, 0.0, 1.0) * 0.65;

    // Active station concentric telemetry rings
    float dActive = length(p - uActivePos);
    float ring1 = smoothstep(0.06, 0.0, abs(dActive - 1.38));
    float ring2 = smoothstep(0.045, 0.0, abs(dActive - (1.45 + fract(uTime * 0.45) * 2.4))) *
                  (1.0 - fract(uTime * 0.45));
    float activeGlow = exp(-dActive * 0.65) * 0.35;

    // Pipeline X-axis holographic sweep beam
    float sweepX = mix(-7.5, 7.5, fract(uTime * 0.14));
    float sweep = smoothstep(1.4, 0.0, abs(p.x - sweepX)) * smoothstep(3.4, 0.0, abs(p.y)) * 0.45;

    // Elliptical smooth edge fade (zero square border cutoff!)
    float radial = length(vec2(p.x * 0.115, p.y * 0.21));
    float fade = 1.0 - smoothstep(0.52, 1.02, radial);

    vec3 gridColDark = vec3(0.32, 0.38, 0.48);
    vec3 gridColLight = vec3(0.16, 0.20, 0.27);
    vec3 baseGridCol = mix(gridColDark, gridColLight, uLightMode);

    float lineMask = clamp(majorLine + minorLine + crosshair, 0.0, 1.0);
    vec3 col = baseGridCol;
    col = mix(col, uActiveColor, clamp(ring1 * 0.95 + ring2 * 0.8 + sweep * 0.75 + activeGlow, 0.0, 1.0));

    float alpha = (lineMask * mix(0.55, 0.38, uLightMode) + ring1 * 0.85 + ring2 * 0.65 + activeGlow * 0.7 + sweep * 0.5) * fade;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

// ─── CUSTOM GLSL HOLOGRAPHIC FRESNEL GLASS SHADER ───────────────────────────
const HOLO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HOLO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uLightMode;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldPos;

  void main() {
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 2.1);
    float scan = sin(vWorldPos.y * 42.0 - uTime * 4.5) * 0.5 + 0.5;
    float scanMask = smoothstep(0.65, 1.0, scan) * 0.22;

    vec3 coreTint = mix(vec3(0.06, 0.08, 0.12), vec3(0.14, 0.17, 0.22), uLightMode);
    vec3 col = mix(coreTint, uColor, clamp(fresnel * 1.15 + scanMask + 0.18, 0.0, 1.0));
    float alpha = clamp((0.16 + fresnel * 0.72 + scanMask) * uIntensity, 0.08, 0.94);

    gl_FragColor = vec4(col, alpha);
  }
`;

// ─── CUSTOM GLSL HOLOGRAPHIC ENERGY COLUMN VEIL ─────────────────────────────
const VEIL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VEIL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float verticalFade = pow(1.0 - vUv.y, 1.75);
    float bars = smoothstep(0.7, 1.0, sin(vUv.x * 62.8318 + uTime * 0.8) * 0.5 + 0.5) * 0.25;
    float scan = smoothstep(0.88, 1.0, sin(vUv.y * 28.0 - uTime * 3.8) * 0.5 + 0.5) * 0.45;
    float alpha = verticalFade * (0.28 + bars + scan) * uOpacity;
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.85));
  }
`;

// ─── CUSTOM GLSL ROTATING RADAR SWEEP DISC (ST-05) ──────────────────────────
const RADAR_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RADAR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;
    float angle = atan(vUv.y, vUv.x);
    float sweepAngle = mod(-uTime * 2.2, 6.283185) - 3.141592;
    float diff = mod(angle - sweepAngle + 6.283185, 6.283185);
    float wedge = smoothstep(1.35, 0.0, diff) * 0.72;
    float edgeRing = smoothstep(0.05, 0.0, abs(r - 0.96)) * 0.85;
    float innerRing = smoothstep(0.035, 0.0, abs(r - 0.55)) * 0.45;
    float alpha = clamp(wedge * (1.0 - r * 0.25) + edgeRing + innerRing, 0.0, 0.92);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161b24);

  const panelGeo = new THREE.PlaneGeometry(10, 4);
  const topPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  topPanel.position.set(0, 6, 0);
  topPanel.rotation.x = Math.PI / 2;

  const sideCyan = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  sideCyan.position.set(-7, 2, 2);
  sideCyan.rotation.y = Math.PI / 2;

  const sideWarm = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xffe135 }));
  sideWarm.position.set(7, 2, -2);
  sideWarm.rotation.y = -Math.PI / 2;

  envScene.add(topPanel, sideCyan, sideWarm);
  const rt = pmrem.fromScene(envScene, 0.04);
  panelGeo.dispose();
  topPanel.material.dispose();
  sideCyan.material.dispose();
  sideWarm.material.dispose();
  pmrem.dispose();
  return rt;
}

function createDialRing(radius, segments = 64, color = 0xffe135) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 0.55) / segments) * Math.PI * 2;
    pts.push(Math.cos(a0) * radius, 0, Math.sin(a0) * radius, Math.cos(a1) * radius, 0, Math.sin(a1) * radius);
    if (i % 4 === 0) {
      const inner = i % 16 === 0 ? radius - 0.14 : radius - 0.07;
      pts.push(Math.cos(a0) * inner, 0, Math.sin(a0) * inner, Math.cos(a0) * radius, 0, Math.sin(a0) * radius);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 });
  return new THREE.LineSegments(geo, mat);
}

export function AiFactoryCanvas({
  progressRef,
  activeIndex = 0,
  overviewMode = false,
  theme = 'dark',
  liteMode = false,
  onSelectStage,
  onPhaseChange,
}) {
  const mountRef = useRef(null);
  const labelRefs = useRef([]);
  const activeRef = useRef(activeIndex);
  const overviewRef = useRef(overviewMode);
  const themeRef = useRef(theme);
  const selectRef = useRef(onSelectStage);
  const phaseCbRef = useRef(onPhaseChange);

  useEffect(() => {
    activeRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    overviewRef.current = overviewMode;
  }, [overviewMode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    selectRef.current = onSelectStage;
  }, [onSelectStage]);

  useEffect(() => {
    phaseCbRef.current = onPhaseChange;
  }, [onPhaseChange]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || liteMode) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envRT = createStudioEnvMap(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 80);
    camera.position.copy(OVERVIEW_CAM.pos);
    const currentLook = OVERVIEW_CAM.look.clone();

    // Precision Studio + Rim Lights
    const hemi = new THREE.HemisphereLight(0xf0f6ff, 0x10141c, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(6, 12, 8);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rimLight.position.set(-8, 5, -6);
    scene.add(hemi, keyLight, rimLight);

    const disposables = [];

    // ─── INFINITE RADIAL-FADE SCI-FI CAD BLUEPRINT FLOOR ─────────────
    const floorGeo = new THREE.PlaneGeometry(24, 14);
    floorGeo.rotateX(-Math.PI / 2);
    const floorUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
      uActivePos: { value: new THREE.Vector2(aiLifecycleStages[activeRef.current].nodePos[0], 0) },
      uActiveColor: { value: new THREE.Color(aiLifecycleStages[activeRef.current].color) },
    };
    const floorMat = new THREE.ShaderMaterial({
      vertexShader: FLOOR_VERT,
      fragmentShader: FLOOR_FRAG,
      uniforms: floorUniforms,
      transparent: true,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.34;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    // ─── SLEEK DUAL FIBER-OPTIC DATA BUS & ARC CONDUITS ──────────────
    const busMetalMat = new THREE.MeshStandardMaterial({
      color: 0x171b22,
      metalness: 0.85,
      roughness: 0.24,
    });
    const busGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe135,
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(busMetalMat, busGlowMat);

    [-0.24, 0.24].forEach((zOff) => {
      const trackGeo = new THREE.BoxGeometry(11.4, 0.04, 0.075);
      const track = new THREE.Mesh(trackGeo, busMetalMat);
      track.position.set(0, -0.31, zOff);
      const stripGeo = new THREE.BoxGeometry(11.4, 0.015, 0.022);
      const strip = new THREE.Mesh(stripGeo, busGlowMat);
      strip.position.set(0, -0.285, zOff);
      scene.add(track, strip);
      disposables.push(trackGeo, stripGeo);
    });

    // Arching fiber-optic spline conduits between consecutive stations
    const arcCurves = [];
    for (let i = 0; i < aiLifecycleStages.length - 1; i++) {
      const a = aiLifecycleStages[i].nodePos;
      const b = aiLifecycleStages[i + 1].nodePos;
      const midX = (a[0] + b[0]) / 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(a[0], 0.05, 0),
        new THREE.Vector3(midX, 0.72, -0.45),
        new THREE.Vector3(b[0], 0.05, 0),
      ]);
      arcCurves.push(curve);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.014, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.32,
      });
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));
      disposables.push(tubeGeo, tubeMat);
    }

    // Streamlined glowing energy pulse streaks along bus & arcs
    const busPulseCount = 32;
    const pulseGeo = new THREE.CapsuleGeometry(0.022, 0.22, 4, 8);
    pulseGeo.rotateZ(Math.PI / 2);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffe135 });
    const busPulses = new THREE.InstancedMesh(pulseGeo, pulseMat, busPulseCount);
    scene.add(busPulses);
    disposables.push(pulseGeo, pulseMat);

    const busPulseData = Array.from({ length: busPulseCount }, (_, i) => ({
      t: i / busPulseCount,
      lane: i % 2 === 0 ? 0.24 : -0.24,
      speed: 0.14 + (i % 4) * 0.025,
    }));

    const arcOrbGeo = new THREE.SphereGeometry(0.042, 12, 12);
    const arcOrbs = new THREE.InstancedMesh(arcOrbGeo, pulseMat, arcCurves.length * 3);
    scene.add(arcOrbs);
    disposables.push(arcOrbGeo);

    // ─── SHARED MACHINED PEDESTAL GEOMETRIES (64-SEG SMOOTH) ─────────
    const outerCollarGeo = new THREE.CylinderGeometry(0.94, 1.04, 0.12, 64);
    const innerDeckGeo = new THREE.CylinderGeometry(0.76, 0.84, 0.14, 64);
    const accentTrimGeo = new THREE.TorusGeometry(0.84, 0.018, 12, 64);
    accentTrimGeo.rotateX(Math.PI / 2);
    const veilGeo = new THREE.CylinderGeometry(0.74, 0.74, 1.35, 48, 1, true);
    const hitGeo = new THREE.CylinderGeometry(1.08, 1.08, 2.3, 16);
    disposables.push(outerCollarGeo, innerDeckGeo, accentTrimGeo, veilGeo, hitGeo);

    const hitTargets = [];
    const stationHandles = [];

    aiLifecycleStages.forEach((stage, idx) => {
      const group = new THREE.Group();
      group.position.set(stage.nodePos[0], stage.nodePos[1], stage.nodePos[2]);
      scene.add(group);

      const stageColor = new THREE.Color(stage.color);

      // Anodized dark-titanium machined pedestal
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x151921,
        metalness: 0.88,
        roughness: 0.22,
      });
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x1f2530,
        metalness: 0.75,
        roughness: 0.28,
      });
      const trimMat = new THREE.MeshBasicMaterial({
        color: stageColor,
        transparent: true,
        opacity: 0.75,
      });
      disposables.push(pedestalMat, deckMat, trimMat);

      const collar = new THREE.Mesh(outerCollarGeo, pedestalMat);
      collar.position.y = -0.46;
      const deck = new THREE.Mesh(innerDeckGeo, deckMat);
      deck.position.y = -0.36;
      const trim = new THREE.Mesh(accentTrimGeo, trimMat);
      trim.position.y = -0.29;
      const dialRing = createDialRing(1.06, 64, stageColor);
      dialRing.position.y = -0.49;
      disposables.push(dialRing.geometry, dialRing.material);

      // Subtle translucent holographic field cylinder rising from pad
      const veilUniforms = {
        uTime: { value: 0 },
        uColor: { value: stageColor.clone() },
        uOpacity: { value: 0.32 },
      };
      const veilMat = new THREE.ShaderMaterial({
        vertexShader: VEIL_VERT,
        fragmentShader: VEIL_FRAG,
        uniforms: veilUniforms,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const veil = new THREE.Mesh(veilGeo, veilMat);
      veil.position.y = 0.36;
      disposables.push(veilMat);

      group.add(collar, deck, trim, dialRing, veil);

      // Click hit volume
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 0.72;
      hitMesh.userData = { stageIndex: idx };
      group.add(hitMesh);
      hitTargets.push(hitMesh);
      disposables.push(hitMat);

      // Holographic Fresnel material unique to each station
      const holoUniforms = {
        uTime: { value: 0 },
        uColor: { value: stageColor.clone() },
        uIntensity: { value: 0.85 },
        uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
      };
      const holoMat = new THREE.ShaderMaterial({
        vertexShader: HOLO_VERT,
        fragmentShader: HOLO_FRAG,
        uniforms: holoUniforms,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const lineMat = new THREE.LineBasicMaterial({
        color: stageColor,
        transparent: true,
        opacity: 0.92,
      });
      const metallicMat = new THREE.MeshStandardMaterial({
        color: 0x141820,
        metalness: 0.9,
        roughness: 0.18,
      });
      disposables.push(holoMat, lineMat, metallicMat);

      // ─── BESPOKE POLISHED SCI-FI CAD SCULPTURE PER STATION ────────
      const rotor = new THREE.Group();
      rotor.position.y = 0.85;
      group.add(rotor);

      let radarUniforms = null;
      let auxA = null;
      let auxB = null;

      if (idx === 0) {
        // ST-01: CAD Blueprint Gyroscope + Architectural Wireframe Node-Cube
        const cubeGeo = new THREE.BoxGeometry(0.66, 0.66, 0.66);
        const cubeEdge = new THREE.EdgesGeometry(cubeGeo);
        const coreBox = new THREE.Mesh(cubeGeo, holoMat);
        const coreWire = new THREE.LineSegments(cubeEdge, lineMat);

        // Glowing corner vertices on blueprint cube
        const nodeGeo = new THREE.SphereGeometry(0.045, 12, 12);
        const nodeMat = new THREE.MeshBasicMaterial({ color: stageColor });
        [-0.33, 0.33].forEach((x) =>
          [-0.33, 0.33].forEach((y) =>
            [-0.33, 0.33].forEach((z) => {
              const dot = new THREE.Mesh(nodeGeo, nodeMat);
              dot.position.set(x, y, z);
              rotor.add(dot);
            })
          )
        );

        const gRing1 = new THREE.TorusGeometry(0.68, 0.014, 12, 64);
        const gRing2 = new THREE.TorusGeometry(0.78, 0.01, 10, 64);
        auxA = new THREE.Mesh(gRing1, metallicMat);
        auxB = new THREE.Mesh(gRing2, trimMat);
        auxA.rotation.x = Math.PI / 3;
        auxB.rotation.y = Math.PI / 2.4;

        rotor.add(coreBox, coreWire, auxA, auxB);
        disposables.push(cubeGeo, cubeEdge, nodeGeo, nodeMat, gRing1, gRing2);
      } else if (idx === 1) {
        // ST-02: Multi-Layer Holographic Frosted Glass UI System Stack
        const pGeo = new THREE.BoxGeometry(1.04, 0.64, 0.022);
        const pEdge = new THREE.EdgesGeometry(pGeo);
        const headerBarGeo = new THREE.BoxGeometry(0.88, 0.06, 0.026);
        const railGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.72, 12);
        railGeo.rotateX(Math.PI / 2);

        [-0.44, 0.44].forEach((rx) => {
          const r = new THREE.Mesh(railGeo, metallicMat);
          r.position.set(rx, 0, 0);
          rotor.add(r);
        });

        [-0.24, -0.08, 0.08, 0.24].forEach((zOff, li) => {
          const layer = new THREE.Group();
          layer.position.set(0, li * 0.03 - 0.04, zOff);
          layer.add(new THREE.Mesh(pGeo, holoMat), new THREE.LineSegments(pEdge, lineMat));
          if (li === 3) {
            const hdr = new THREE.Mesh(headerBarGeo, trimMat);
            hdr.position.set(0, 0.22, 0.01);
            layer.add(hdr);
          }
          rotor.add(layer);
        });

        // Scanning laser cursor bar sweeping across front UI glass
        const scanGeo = new THREE.BoxGeometry(1.06, 0.02, 0.035);
        auxA = new THREE.Mesh(scanGeo, trimMat);
        auxA.position.z = 0.29;
        rotor.add(auxA);
        disposables.push(pGeo, pEdge, headerBarGeo, railGeo, scanGeo);
      } else if (idx === 2) {
        // ST-03: Neural AI Core inside Multi-Ring Deterministic Shield Lattice
        const sphereGeo = new THREE.IcosahedronGeometry(0.36, 2);
        const sphereCore = new THREE.Mesh(sphereGeo, holoMat);

        const cageGeo = new THREE.IcosahedronGeometry(0.62, 1);
        const cageEdge = new THREE.EdgesGeometry(cageGeo);
        auxA = new THREE.LineSegments(cageEdge, lineMat);

        const orbit1Geo = new THREE.TorusGeometry(0.76, 0.012, 10, 64);
        auxB = new THREE.Group();
        const o1 = new THREE.Mesh(orbit1Geo, trimMat);
        const o2 = new THREE.Mesh(orbit1Geo, metallicMat);
        o2.rotation.x = Math.PI / 2;
        o2.rotation.y = Math.PI / 4;
        auxB.add(o1, o2);

        // Orbiting agent nodes
        const satGeo = new THREE.OctahedronGeometry(0.06, 0);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          const s = new THREE.Mesh(satGeo, trimMat);
          s.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0);
          auxB.add(s);
        }

        rotor.add(sphereCore, auxA, auxB);
        disposables.push(sphereGeo, cageGeo, cageEdge, orbit1Geo, satGeo);
      } else if (idx === 3) {
        // ST-04: Machined Obsidian Server Blade Array + Cloud Orbital Relay
        const bladeCoords = [
          [-0.26, -0.22, 0.72],
          [0.26, -0.22, 0.94],
          [-0.26, 0.22, 0.84],
          [0.26, 0.22, 0.62],
        ];
        const ledGeo = new THREE.BoxGeometry(0.18, 0.025, 0.018);

        bladeCoords.forEach(([bx, bz, bh]) => {
          const bGeo = new THREE.BoxGeometry(0.32, bh, 0.28);
          const bEdge = new THREE.EdgesGeometry(bGeo);
          const blade = new THREE.Group();
          blade.position.set(bx, bh / 2 - 0.56, bz);
          blade.add(new THREE.Mesh(bGeo, metallicMat), new THREE.LineSegments(bEdge, lineMat));

          // Glowing server rack LEDs
          for (let li = 0; li < 3; li++) {
            const led = new THREE.Mesh(ledGeo, trimMat);
            led.position.set(0, bh / 2 - 0.14 - li * 0.12, 0.145);
            blade.add(led);
          }
          rotor.add(blade);
          disposables.push(bGeo, bEdge);
        });

        // Floating Cloud Orbital Uplink Halo above server blades
        const haloGeo = new THREE.TorusGeometry(0.56, 0.016, 12, 64);
        haloGeo.rotateX(Math.PI / 2);
        auxA = new THREE.Mesh(haloGeo, trimMat);
        auxA.position.y = 0.58;
        const beamGeo = new THREE.CylinderGeometry(0.05, 0.22, 0.85, 24, 1, true);
        const beam = new THREE.Mesh(beamGeo, holoMat);
        beam.position.y = 0.15;
        rotor.add(auxA, beam);
        disposables.push(ledGeo, haloGeo, beamGeo);
      } else {
        // ST-05: Holographic Volumetric Telemetry Radar & Signal Monitor
        radarUniforms = {
          uTime: { value: 0 },
          uColor: { value: stageColor.clone() },
        };
        const discGeo = new THREE.PlaneGeometry(1.38, 1.38);
        discGeo.rotateX(-Math.PI / 2);
        const radarMat = new THREE.ShaderMaterial({
          vertexShader: RADAR_VERT,
          fragmentShader: RADAR_FRAG,
          uniforms: radarUniforms,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const radarDisc = new THREE.Mesh(discGeo, radarMat);
        radarDisc.position.y = -0.05;

        const frameRingGeo = new THREE.TorusGeometry(0.7, 0.022, 12, 64);
        frameRingGeo.rotateX(Math.PI / 2);
        const frameRing = new THREE.Mesh(frameRingGeo, metallicMat);
        frameRing.position.y = -0.05;

        // Expanding concentric pulse ring + sentinel arc
        const pulseGeo = new THREE.TorusGeometry(0.56, 0.012, 10, 64);
        pulseGeo.rotateX(Math.PI / 2);
        auxA = new THREE.Mesh(pulseGeo, trimMat);
        auxA.position.y = 0.22;

        const arcGeo = new THREE.TorusGeometry(0.46, 0.018, 12, 48, Math.PI * 1.1);
        auxB = new THREE.Mesh(arcGeo, trimMat);
        auxB.position.y = 0.28;
        auxB.rotation.x = 0.45;

        // Tilt assembly cleanly toward camera
        const radarRig = new THREE.Group();
        radarRig.rotation.x = 0.34;
        radarRig.add(radarDisc, frameRing, auxA, auxB);
        rotor.add(radarRig);

        disposables.push(discGeo, radarMat, frameRingGeo, pulseGeo, arcGeo);
      }

      stationHandles.push({
        group,
        rotor,
        dialRing,
        trimMat,
        holoUniforms,
        veilUniforms,
        radarUniforms,
        auxA,
        auxB,
        stageColor,
        anchorPos: new THREE.Vector3(stage.nodePos[0], 2.02, stage.nodePos[2]),
      });
    });

    // ─── INTERACTION: DRAG ORBIT + CLICK RAYCAST ─────────────────────
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredIdx = -1;
    let isDragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;
    let orbitYaw = 0;
    let orbitPitch = 0;

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onDown = (e) => {
      isDragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onMove = (e) => {
      updatePointer(e);
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDist += Math.hypot(dx, dy);
        orbitYaw = THREE.MathUtils.clamp(orbitYaw - dx * 0.0045, -0.75, 0.75);
        orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.0035, -0.25, 0.38);
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitTargets, false);
        hoveredIdx = hits.length ? hits[0].object.userData.stageIndex : -1;
        renderer.domElement.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'grab';
      }
    };

    const onUp = () => {
      isDragging = false;
    };

    const onClick = (e) => {
      if (dragDist > 8) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length && selectRef.current) {
        orbitYaw = 0;
        orbitPitch = 0;
        selectRef.current(hits[0].object.userData.stageIndex);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('click', onClick);

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 400;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObs.observe(container);

    let inView = true;
    let needsSnap = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !inView) {
          needsSnap = true;
        }
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const dummy = new THREE.Object3D();
    const projVec = new THREE.Vector3();
    const clock = new THREE.Clock();
    let animId = 0;
    let smoothP = progressRef?.current || 0;
    let lastPhaseKey = '';

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!inView) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const isLight = themeRef.current === 'light';

      // Evaluate scroll-driven factory trajectory (if progressRef provided)
      let camBasePos;
      let camBaseLook;
      let curIdx = activeRef.current;

      if (progressRef && !overviewRef.current) {
        const targetP = progressRef.current || 0;
        if (needsSnap) {
          if (Math.abs(targetP - smoothP) > 0.35) {
            smoothP = targetP;
          }
          needsSnap = false;
        }
        smoothP += (targetP - smoothP) * (1 - Math.exp(-dt * 8.0));
        const stCam = computeFactoryScrollCamera(smoothP);
        camBasePos = stCam.pos;
        camBaseLook = stCam.look;
        curIdx = stCam.activeIndex;

        const key = `${stCam.phase}:${curIdx}`;
        if (key !== lastPhaseKey && phaseCbRef.current) {
          lastPhaseKey = key;
          phaseCbRef.current({ phase: stCam.phase, activeIndex: curIdx });
        }
      } else {
        const stManual = aiLifecycleStages[curIdx];
        camBasePos = overviewRef.current
          ? OVERVIEW_CAM.pos
          : new THREE.Vector3(...stManual.cameraPos);
        camBaseLook = overviewRef.current
          ? OVERVIEW_CAM.look
          : new THREE.Vector3(stManual.lookAt[0], 0.55, stManual.lookAt[2]);
      }

      const curStage = aiLifecycleStages[curIdx];
      const activeCol = new THREE.Color(curStage.color);

      // Smoothly update floor shader uniforms
      floorUniforms.uTime.value = elapsed;
      floorUniforms.uLightMode.value = THREE.MathUtils.lerp(
        floorUniforms.uLightMode.value,
        isLight ? 1.0 : 0.0,
        dt * 6
      );
      floorUniforms.uActivePos.value.lerp(new THREE.Vector2(curStage.nodePos[0], 0), dt * 5);
      floorUniforms.uActiveColor.value.lerp(activeCol, dt * 5);

      busGlowMat.color.lerp(activeCol, dt * 5);
      pulseMat.color.lerp(activeCol, dt * 5);

      // Animate stations
      stationHandles.forEach((st, idx) => {
        const isActive = idx === curIdx;
        const isHovered = idx === hoveredIdx;

        st.holoUniforms.uTime.value = elapsed;
        st.holoUniforms.uLightMode.value = floorUniforms.uLightMode.value;
        st.holoUniforms.uIntensity.value = THREE.MathUtils.lerp(
          st.holoUniforms.uIntensity.value,
          isActive ? 1.15 : isHovered ? 0.92 : 0.58,
          dt * 6
        );
        st.veilUniforms.uTime.value = elapsed;
        st.veilUniforms.uOpacity.value = THREE.MathUtils.lerp(
          st.veilUniforms.uOpacity.value,
          isActive ? 0.65 : isHovered ? 0.38 : 0.14,
          dt * 6
        );
        st.trimMat.opacity = isActive ? 1.0 : isHovered ? 0.78 : 0.42;

        const targetScale = isActive ? 1.12 : isHovered ? 1.04 : 0.92;
        st.rotor.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), dt * 6);
        st.rotor.position.y = 0.85 + Math.sin(elapsed * 1.9 + idx * 1.15) * (isActive ? 0.09 : 0.04);
        st.dialRing.rotation.y += dt * (isActive ? 0.45 : 0.14);

        // Station-specific precision motion
        if (idx === 0) {
          st.rotor.rotation.y += dt * (isActive ? 0.48 : 0.18);
          if (st.auxA) st.auxA.rotation.z += dt * 0.7;
          if (st.auxB) st.auxB.rotation.x -= dt * 0.55;
        } else if (idx === 1) {
          st.rotor.rotation.y = Math.sin(elapsed * 0.7) * 0.28;
          if (st.auxA) st.auxA.position.y = Math.sin(elapsed * 2.4) * 0.26;
        } else if (idx === 2) {
          st.rotor.rotation.y += dt * 0.32;
          if (st.auxA) {
            st.auxA.rotation.x -= dt * 0.45;
            st.auxA.rotation.y += dt * 0.6;
          }
          if (st.auxB) st.auxB.rotation.z += dt * (isActive ? 1.1 : 0.4);
        } else if (idx === 3) {
          st.rotor.rotation.y += dt * (isActive ? 0.35 : 0.14);
          if (st.auxA) {
            st.auxA.rotation.z += dt * 0.85;
            st.auxA.position.y = 0.56 + Math.sin(elapsed * 2.6) * 0.06;
          }
        } else if (idx === 4) {
          if (st.radarUniforms) st.radarUniforms.uTime.value = elapsed;
          if (st.auxA) {
            const p = (elapsed * 0.65) % 1;
            st.auxA.scale.setScalar(0.55 + p * 0.75);
          }
          if (st.auxB) st.auxB.rotation.z -= dt * 1.1;
        }
      });

      // Stream bus pulses
      for (let i = 0; i < busPulseCount; i++) {
        const p = busPulseData[i];
        p.t = (p.t + p.speed * dt) % 1;
        const x = THREE.MathUtils.lerp(-5.6, 5.6, p.t);
        dummy.position.set(x, -0.265, p.lane);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        busPulses.setMatrixAt(i, dummy.matrix);
      }
      busPulses.instanceMatrix.needsUpdate = true;

      // Stream glowing orbs along curved fiber arcs
      let orbIdx = 0;
      arcCurves.forEach((curve, ci) => {
        for (let k = 0; k < 3; k++) {
          const t = (elapsed * 0.34 + k / 3 + ci * 0.17) % 1;
          curve.getPoint(t, dummy.position);
          const s = ci === curIdx || ci === curIdx - 1 ? 1.25 : 0.72;
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          arcOrbs.setMatrixAt(orbIdx++, dummy.matrix);
        }
      });
      arcOrbs.instanceMatrix.needsUpdate = true;

      // Camera glide + optional gentle drag orbit offset
      const offset = camBasePos.clone().sub(camBaseLook);
      const sph = new THREE.Spherical().setFromVector3(offset);
      sph.theta += orbitYaw;
      sph.phi = THREE.MathUtils.clamp(sph.phi + orbitPitch, 0.52, 1.32);
      const targetCamPos = new THREE.Vector3().setFromSpherical(sph).add(camBaseLook);

      camera.position.lerp(targetCamPos, Math.min(dt * 4.8, 1));
      currentLook.lerp(camBaseLook, Math.min(dt * 5.2, 1));
      camera.lookAt(currentLook);

      renderer.render(scene, camera);

      // Project crisp 3D-to-2D CAD callout tags directly via refs (0 React renders)
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      stationHandles.forEach((st, idx) => {
        const el = labelRefs.current[idx];
        if (!el) return;
        projVec.copy(st.anchorPos).project(camera);
        const visible = projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1.05 && projVec.y < 1.05;
        if (!visible) {
          el.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * cw;
        const sy = (-projVec.y * 0.5 + 0.5) * ch;
        el.style.opacity = idx === curIdx ? '1' : '0.68';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
      });
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('click', onClick);
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [liteMode]);

  if (liteMode) {
    return (
      <div className="w-full h-full flex items-center justify-center blueprint-grid p-6">
        <div className="flex items-center gap-3 flex-wrap justify-center">
          {aiLifecycleStages.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStage?.(idx)}
              className="px-3 py-2 font-mono text-[11px] uppercase border transition-colors cursor-pointer"
              style={{
                borderColor: idx === activeIndex ? s.color : 'var(--color-border)',
                color: idx === activeIndex ? s.color : 'var(--color-ink-secondary)',
              }}
            >
              {s.index} · {s.shortTitle}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full relative touch-pan-y"
        aria-label="Interactive 3D holographic AI engineering lifecycle diagram"
      />

      {/* Projected 3D-to-2D Precision CAD Station Callouts */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {aiLifecycleStages.map((s, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={s.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectStage?.(idx)}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
              className="pointer-events-auto absolute top-0 left-0 flex flex-col items-center cursor-pointer group"
            >
              <span
                className={`px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase whitespace-nowrap border backdrop-blur-md transition-colors ${
                  isActive
                    ? 'bg-(--color-bg)/95 text-(--color-ink) font-bold'
                    : 'bg-(--color-surface-glass) text-(--color-ink-secondary) border-(--color-border) group-hover:text-(--color-ink)'
                }`}
                style={{ borderColor: isActive ? s.color : undefined }}
              >
                <span style={{ color: s.color }} className="mr-1 font-bold">
                  {s.index}
                </span>
                {s.shortTitle}
              </span>
              <span
                className="w-px h-3"
                style={{ backgroundColor: isActive ? s.color : 'var(--color-border-mid)' }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
