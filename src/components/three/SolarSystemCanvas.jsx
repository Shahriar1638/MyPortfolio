import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { skillDomains } from '../../data/skills';

// ─── GLSL: CENTRAL ENGINEERING STAR (ANIMATED PLASMA + CORONA) ──────────────
const SUN_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SUN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float plasma(vec3 p) {
    float v = sin(p.x * 3.1 + uTime * 0.9) * cos(p.y * 3.4 - uTime * 0.7);
    v += sin(p.z * 4.2 + p.x * 2.5 - uTime * 1.1) * 0.55;
    v += cos((p.x + p.y + p.z) * 5.2 + uTime * 1.4) * 0.3;
    return v * 0.5 + 0.5;
  }

  void main() {
    float n = plasma(normalize(vLocalPos) * 2.2);
    float fresnel = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0), 1.85);

    vec3 hotCore = mix(vec3(1.0, 0.96, 0.72), vec3(1.0, 0.92, 0.35), uLightMode);
    vec3 signalGold = mix(vec3(1.0, 0.85, 0.16), vec3(0.92, 0.65, 0.02), uLightMode);
    vec3 amberRim = vec3(1.0, 0.44, 0.12);

    vec3 col = mix(signalGold, hotCore, smoothstep(0.25, 0.85, n));
    col = mix(col, amberRim, fresnel * 0.78);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ─── GLSL: PROCEDURAL SCI-FI PLANET (DAY/NIGHT TERMINATOR + MERIDIAN GRID) ──
const PLANET_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;
  void main() {
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * wp;
    vViewNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLANET_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uFocus;
  uniform float uLightMode;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  float surfaceBands(vec3 p, float seed) {
    float lat = p.y * (4.5 + mod(seed, 3.0));
    float swirl = sin(p.x * 4.2 + seed) * cos(p.z * 4.2 - seed * 0.7) * 0.85;
    float f = sin(lat + swirl + uTime * 0.18) * 0.5 + 0.5;
    float detail = sin(p.x * 11.0 + p.y * 9.0 + seed * 2.0) * cos(p.z * 10.0 - seed) * 0.22;
    return clamp(f + detail, 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 sunDir = normalize(-vWorldPos); // Star is at (0,0,0)
    float sunDot = dot(N, sunDir);
    float dayMask = smoothstep(-0.22, 0.32, sunDot);

    float band = surfaceBands(vLocalPos, uSeed);
    vec3 darkBase = mix(vec3(0.055, 0.068, 0.095), vec3(0.14, 0.17, 0.22), uLightMode);
    vec3 daySurface = mix(uColorB * 0.65, uColorA, band);
    vec3 litSurface = mix(darkBase, daySurface, 0.28 + dayMask * 0.72);

    // Subtle sci-fi holographic lat/lon cartography grid (brighter on dark side & when focused)
    float lon = atan(vLocalPos.z, vLocalPos.x) * 6.0 / 3.141592;
    float lat = asin(clamp(vLocalPos.y, -1.0, 1.0)) * 6.0 / 3.141592;
    float lonLine = smoothstep(0.92, 0.99, abs(cos(lon * 3.141592)));
    float latLine = smoothstep(0.93, 0.99, abs(cos(lat * 3.141592)));
    float grid = clamp(lonLine + latLine, 0.0, 1.0);

    // Specular glint from central star
    vec3 halfVec = normalize(sunDir + normalize(cameraPosition - vWorldPos));
    float spec = pow(max(dot(N, halfVec), 0.0), 28.0) * dayMask * 0.45;

    // Atmospheric Fresnel rim
    float fresnel = pow(1.0 - clamp(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0, 1.0), 2.3);

    vec3 col = litSurface;
    col += uColorA * grid * (0.14 + (1.0 - dayMask) * 0.28 + uFocus * 0.22);
    col += vec3(1.0, 0.98, 0.9) * spec;
    col = mix(col, uColorA, clamp(fresnel * (0.65 + uFocus * 0.35), 0.0, 0.92));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ─── GLSL: PLANETARY ATMOSPHERE HALO SHELL ──────────────────────────────────
const ATMO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float f = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0), 2.8);
    gl_FragColor = vec4(uColor, clamp(f * uIntensity, 0.0, 0.85));
  }
`;

// ─── GLSL: CALIBRATED PLANETARY DATA RINGS ──────────────────────────────────
const RING_VERT = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  uniform float uOpacity;
  varying vec2 vPos;

  void main() {
    float r = length(vPos);
    float t = clamp((r - uInner) / max(uOuter - uInner, 0.001), 0.0, 1.0);
    float edgeFade = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.85, t);
    float bands = 0.55 + 0.45 * sin(t * 28.0);
    float gap = smoothstep(0.03, 0.06, abs(t - 0.56));
    float angle = atan(vPos.y, vPos.x);
    float ticks = 0.72 + 0.28 * smoothstep(0.4, 0.9, sin(angle * 36.0 + uTime * 0.6));
    float alpha = edgeFade * bands * gap * ticks * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createOrbitEllipse(radius, inclination = 0, segments = 160, color = 0x3b4352) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    const y = Math.sin(a) * radius * inclination;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.26 });
  return new THREE.Line(geo, mat);
}

function getPlanetWorldPos(dom, elapsed) {
  const angle = dom.baseAngle + elapsed * dom.orbitSpeed;
  return new THREE.Vector3(
    Math.cos(angle) * dom.orbitRadius,
    Math.sin(angle) * dom.orbitRadius * dom.inclination,
    Math.sin(angle) * dom.orbitRadius
  );
}

// Compute smooth camera position & lookAt for normalized scroll progress p in [0, 1]
// Timeline:
//   0.00 -> 0.06 : Star Insertion Approach
//   0.06 -> 0.86 : 8 Planets (0.10 per planet, smooth flyby & lock)
//   0.86 -> 1.00 : Grand Bird's-Eye Zoom-Out of the Entire Solar System
function computeCameraTargets(p, planetPositions) {
  const n = planetPositions.length;
  const startP = 0.06;
  const endP = 0.86;

  // Helper: ideal hero framing for planet i (planet sits cleanly on right-center, HUD on left)
  const getPlanetFraming = (idx) => {
    const pos = planetPositions[idx];
    const dom = skillDomains[idx];
    const radialOut = pos.clone().setY(0).normalize();
    const tangent = new THREE.Vector3(-radialOut.z, 0, radialOut.x); // right-hand tangent

    const dist = dom.planetRadius * 4.4 + 2.1;
    const camPos = pos
      .clone()
      .addScaledVector(radialOut, dist * 0.72)
      .addScaledVector(tangent, dist * 0.62)
      .add(new THREE.Vector3(0, dom.planetRadius * 1.15 + 0.9, 0));

    // Shift lookAt slightly toward -tangent so the 3D planet frames cleanly on the right of the viewport!
    const lookTarget = pos.clone().addScaledVector(tangent, -dom.planetRadius * 0.78);
    return { camPos, lookTarget };
  };

  // Bird's-eye panoramic framing of the entire solar system
  const overviewPos = new THREE.Vector3(0, 44, 34);
  const overviewLook = new THREE.Vector3(0, -1.2, 0);

  // Phase 0: Insertion from Star Core to Planet 0
  if (p < startP) {
    const t = THREE.MathUtils.smoothstep(p / startP, 0, 1);
    const introPos = new THREE.Vector3(0, 12.5, 19.5);
    const introLook = new THREE.Vector3(0, 0, 0);
    const first = getPlanetFraming(0);
    return {
      camPos: introPos.lerp(first.camPos, t),
      lookTarget: introLook.lerp(first.lookTarget, t),
      phase: t < 0.45 ? 'intro' : 'planet',
      activeIndex: 0,
    };
  }

  // Phase 9: Grand Bird's-Eye Zoom-Out
  if (p >= endP) {
    const t = THREE.MathUtils.smoothstep((p - endP) / (1 - endP), 0, 1);
    const last = getPlanetFraming(n - 1);
    // Arc smoothly up and out
    const camPos = last.camPos.clone().lerp(overviewPos, t);
    camPos.y += Math.sin(t * Math.PI) * 7.5;
    const lookTarget = last.lookTarget.clone().lerp(overviewLook, t);
    return {
      camPos,
      lookTarget,
      phase: t > 0.22 ? 'overview' : 'planet',
      activeIndex: n - 1,
      overviewBlend: t,
    };
  }

  // Phases 1..8: Planet-by-Planet Flythrough
  const span = (endP - startP) / n; // 0.10 per planet
  const localFloat = (p - startP) / span; // 0 .. 8
  const idx = Math.min(Math.floor(localFloat), n - 1);
  const within = localFloat - idx; // 0..1 within current planet slot

  // Hold cleanly on planet for first 62% of its slot, then glide smoothly to the next planet!
  const holdFraction = 0.62;
  const curFrame = getPlanetFraming(idx);

  if (idx === n - 1 || within <= holdFraction) {
    // Subtle orbital breathing dolly while showcasing this planet
    const breathe = Math.sin((within / holdFraction) * Math.PI) * 0.45;
    const dir = curFrame.camPos.clone().sub(curFrame.lookTarget).normalize();
    curFrame.camPos.addScaledVector(dir, -breathe);
    return {
      camPos: curFrame.camPos,
      lookTarget: curFrame.lookTarget,
      phase: 'planet',
      activeIndex: idx,
      overviewBlend: 0,
    };
  }

  const nextFrame = getPlanetFraming(idx + 1);
  const t = THREE.MathUtils.smoothstep((within - holdFraction) / (1 - holdFraction), 0, 1);
  const camPos = curFrame.camPos.clone().lerp(nextFrame.camPos, t);
  // Graceful banked arc upward during transit between orbits
  camPos.y += Math.sin(t * Math.PI) * 3.4;
  const lookTarget = curFrame.lookTarget.clone().lerp(nextFrame.lookTarget, t);

  return {
    camPos,
    lookTarget,
    phase: 'planet',
    activeIndex: t > 0.55 ? idx + 1 : idx,
    overviewBlend: 0,
  };
}

export function SolarSystemCanvas({
  progressRef,
  theme = 'dark',
  liteMode = false,
  onPhaseChange,
  onJumpToPlanet,
}) {
  const mountRef = useRef(null);
  const planetTagRefs = useRef([]);
  const moonTagRefs = useRef([]);
  const themeRef = useRef(theme);
  const phaseCbRef = useRef(onPhaseChange);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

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

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 220);
    camera.position.set(0, 12.5, 19.5);

    const disposables = [];

    // ─── CENTRAL ENGINEERING STAR & CALIBRATED GYRO RINGS ────────────
    const sunGeo = new THREE.SphereGeometry(2.25, 48, 48);
    const sunUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
    };
    const sunMat = new THREE.ShaderMaterial({
      vertexShader: SUN_VERT,
      fragmentShader: SUN_FRAG,
      uniforms: sunUniforms,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    scene.add(sunMesh);

    // Outer solar corona Fresnel shell
    const coronaGeo = new THREE.SphereGeometry(2.95, 36, 36);
    const coronaUniforms = {
      uColor: { value: new THREE.Color('#FFE135') },
      uIntensity: { value: 0.95 },
    };
    const coronaMat = new THREE.ShaderMaterial({
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      uniforms: coronaUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    scene.add(coronaMesh);

    // Calibrated Endfield Gyro Rings around the Star
    const gyro1Geo = new THREE.TorusGeometry(3.45, 0.025, 10, 96);
    const gyro2Geo = new THREE.TorusGeometry(4.1, 0.018, 10, 96);
    const gyroMat = new THREE.MeshBasicMaterial({
      color: 0xffe135,
      transparent: true,
      opacity: 0.45,
    });
    const gyro1 = new THREE.Mesh(gyro1Geo, gyroMat);
    gyro1.rotation.x = Math.PI / 2.6;
    const gyro2 = new THREE.Mesh(gyro2Geo, gyroMat);
    gyro2.rotation.x = -Math.PI / 3.2;
    gyro2.rotation.y = 0.6;
    scene.add(gyro1, gyro2);
    disposables.push(sunGeo, sunMat, coronaGeo, coronaMat, gyro1Geo, gyro2Geo, gyroMat);

    // ─── STARFIELD & ECLIPTIC TELEMETRY DUST BELT (2 DRAW CALLS) ─────
    const starCount = 950;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 52 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 0.24,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);
    disposables.push(starGeo, starMat);

    // Ecliptic belt particles between outer and inner orbits
    const beltCount = 420;
    const beltGeo = new THREE.OctahedronGeometry(0.065, 0);
    const beltMat = new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.52,
    });
    const beltInstanced = new THREE.InstancedMesh(beltGeo, beltMat, beltCount);
    const beltDummy = new THREE.Object3D();
    for (let i = 0; i < beltCount; i++) {
      const r = 14.3 + Math.random() * 17.5;
      const a = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.4;
      beltDummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      beltDummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      beltDummy.scale.setScalar(0.5 + Math.random() * 1.1);
      beltDummy.updateMatrix();
      beltInstanced.setMatrixAt(i, beltDummy.matrix);
    }
    beltInstanced.instanceMatrix.needsUpdate = true;
    scene.add(beltInstanced);
    disposables.push(beltGeo, beltMat);

    // ─── BUILD ALL 8 PLANETS + RINGS + ORBITING SKILL MOONS ──────────
    const moonGeo = new THREE.SphereGeometry(0.115, 16, 16);
    const moonRingGeo = new THREE.TorusGeometry(0.17, 0.01, 6, 24);
    moonRingGeo.rotateX(Math.PI / 2);
    disposables.push(moonGeo, moonRingGeo);

    const planetHandles = skillDomains.map((dom) => {
      // Main Orbital Track around the Star
      const orbitLine = createOrbitEllipse(dom.orbitRadius, dom.inclination, 160, new THREE.Color(dom.color));
      scene.add(orbitLine);
      disposables.push(orbitLine.geometry, orbitLine.material);

      // Planet Group
      const group = new THREE.Group();
      scene.add(group);

      const colA = new THREE.Color(dom.color);
      const colB = new THREE.Color(dom.secondaryColor);

      // Procedural GLSL Planet Sphere
      const pGeo = new THREE.SphereGeometry(dom.planetRadius, 48, 48);
      const pUniforms = {
        uTime: { value: 0 },
        uSeed: { value: dom.seed },
        uFocus: { value: 0 },
        uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
        uColorA: { value: colA },
        uColorB: { value: colB },
      };
      const pMat = new THREE.ShaderMaterial({
        vertexShader: PLANET_VERT,
        fragmentShader: PLANET_FRAG,
        uniforms: pUniforms,
      });
      const planetMesh = new THREE.Mesh(pGeo, pMat);
      group.add(planetMesh);

      // Concentric Fresnel Atmosphere Shell
      const atmoGeo = new THREE.SphereGeometry(dom.planetRadius * 1.14, 36, 36);
      const atmoUniforms = {
        uColor: { value: colA.clone() },
        uIntensity: { value: 0.62 },
      };
      const atmoMat = new THREE.ShaderMaterial({
        vertexShader: ATMO_VERT,
        fragmentShader: ATMO_FRAG,
        uniforms: atmoUniforms,
        transparent: true,
        depthWrite: false,
      });
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      group.add(atmoMesh);
      disposables.push(pGeo, pMat, atmoGeo, atmoMat);

      // Optional Calibrated Planetary Data Rings
      let ringUniforms = null;
      if (dom.hasRings) {
        const inner = dom.planetRadius * 1.42;
        const outer = dom.planetRadius * 2.18;
        const rGeo = new THREE.RingGeometry(inner, outer, 96);
        ringUniforms = {
          uColor: { value: colA.clone() },
          uTime: { value: 0 },
          uInner: { value: inner },
          uOuter: { value: outer },
          uOpacity: { value: 0.58 },
        };
        const rMat = new THREE.ShaderMaterial({
          vertexShader: RING_VERT,
          fragmentShader: RING_FRAG,
          uniforms: ringUniforms,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(rGeo, rMat);
        ringMesh.rotation.x = Math.PI / 2 + (dom.ringTilt || 0.3);
        group.add(ringMesh);
        disposables.push(rGeo, rMat);
      }

      // Orbiting Skill Moons (one 3D satellite per skill chip!)
      const moonMat = new THREE.MeshBasicMaterial({ color: colA });
      const moonTrackMat = new THREE.LineBasicMaterial({
        color: colA,
        transparent: true,
        opacity: 0.22,
      });
      disposables.push(moonMat, moonTrackMat);

      const moons = dom.chips.map((skillName, mi) => {
        const count = dom.chips.length;
        const mRadius = dom.planetRadius * (1.85 + (mi % 2) * 0.55) + 0.55;
        const mIncl = ((mi % 3) - 1) * 0.28;
        const mAngle0 = (mi / count) * Math.PI * 2;
        const mSpeed = (mi % 2 === 0 ? 1 : -1) * (0.28 + (mi % 3) * 0.08);

        // Mini moon orbital ellipse
        const trackPts = [];
        for (let k = 0; k <= 64; k++) {
          const a = (k / 64) * Math.PI * 2;
          trackPts.push(new THREE.Vector3(Math.cos(a) * mRadius, Math.sin(a) * mRadius * mIncl, Math.sin(a) * mRadius));
        }
        const trackGeo = new THREE.BufferGeometry().setFromPoints(trackPts);
        const trackLine = new THREE.Line(trackGeo, moonTrackMat);
        group.add(trackLine);
        disposables.push(trackGeo);

        const moonGroup = new THREE.Group();
        const mMesh = new THREE.Mesh(moonGeo, moonMat);
        const mRing = new THREE.Mesh(moonRingGeo, moonMat);
        moonGroup.add(mMesh, mRing);
        group.add(moonGroup);

        return {
          skillName,
          moonGroup,
          trackLine,
          mRadius,
          mIncl,
          mAngle0,
          mSpeed,
        };
      });

      return {
        dom,
        group,
        planetMesh,
        orbitLine,
        pUniforms,
        atmoUniforms,
        ringUniforms,
        moonTrackMat,
        moons,
      };
    });

    // ─── CROSS-DOMAIN ORBITAL RESONANCE ARCS (ILLUMINATED IN BIRD'S-EYE) ─
    const arcPairs = [];
    const seenPairs = new Set();
    skillDomains.forEach((dom, i) => {
      dom.connections.forEach((cid) => {
        const j = skillDomains.findIndex((d) => d.id === cid);
        if (j < 0) return;
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seenPairs.has(key)) return;
        seenPairs.add(key);

        const segs = 24;
        const posArr = new Float32Array((segs + 1) * 3);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const mat = new THREE.LineBasicMaterial({
          color: new THREE.Color(dom.color),
          transparent: true,
          opacity: 0,
        });
        const line = new THREE.Line(geo, mat);
        scene.add(line);
        disposables.push(geo, mat);
        arcPairs.push({ i, j, segs, posArr, geo, mat });
      });
    });

    // Subtle Pointer Parallax
    let ptrX = 0;
    let ptrY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      ptrX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptrY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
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
      { threshold: 0.02 }
    );
    io.observe(container);

    // ─── RENDER LOOP WITH SILKY SCROLL DAMPING ───────────────────────
    const clock = new THREE.Clock();
    let animId = 0;
    let smoothProgress = progressRef.current || 0;
    const currentLook = new THREE.Vector3(0, 0, 0);
    const projVec = new THREE.Vector3();
    const moonWorld = new THREE.Vector3();
    let lastReportedKey = '';

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!inView) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const isLight = themeRef.current === 'light';

      // Smoothly damp scroll progress (snap cleanly after big nav jumps so camera never whips)
      const targetP = progressRef.current ?? 0;
      if (needsSnap) {
        if (Math.abs(targetP - smoothProgress) > 0.35) {
          smoothProgress = targetP;
        }
        needsSnap = false;
      }
      smoothProgress += (targetP - smoothProgress) * (1 - Math.exp(-dt * 7.5));

      // Update central star & ambience
      sunUniforms.uTime.value = elapsed;
      sunUniforms.uLightMode.value = THREE.MathUtils.lerp(
        sunUniforms.uLightMode.value,
        isLight ? 1.0 : 0.0,
        dt * 6
      );
      sunMesh.rotation.y = elapsed * 0.14;
      gyro1.rotation.z = elapsed * 0.22;
      gyro2.rotation.y = -elapsed * 0.18;
      beltInstanced.rotation.y = elapsed * 0.02;
      starField.rotation.y = elapsed * 0.005;
      starMat.color.setHex(isLight ? 0x64748b : 0xdbeafe);
      starMat.opacity = isLight ? 0.32 : 0.72;
      coronaMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      coronaUniforms.uIntensity.value = isLight ? 0.45 : 0.95;

      // Advance all 8 planets along their elliptical orbits
      const livePositions = planetHandles.map((ph) => {
        const pos = getPlanetWorldPos(ph.dom, elapsed);
        ph.group.position.copy(pos);
        ph.planetMesh.rotation.y = elapsed * 0.25 + ph.dom.seed;
        ph.pUniforms.uTime.value = elapsed;
        ph.pUniforms.uLightMode.value = sunUniforms.uLightMode.value;
        if (ph.ringUniforms) ph.ringUniforms.uTime.value = elapsed;
        return pos;
      });

      // Evaluate cinematic camera flight path
      const camState = computeCameraTargets(smoothProgress, livePositions);
      const isOverview = camState.phase === 'overview';
      const isIntro = camState.phase === 'intro';
      const activeIdx = camState.activeIndex;

      // Apply subtle mouse parallax so the scene feels tactile & alive
      const parallaxScale = isOverview ? 2.4 : 0.55;
      const finalCamTarget = camState.camPos
        .clone()
        .add(new THREE.Vector3(ptrX * parallaxScale, ptrY * parallaxScale * 0.6, 0));

      camera.position.lerp(finalCamTarget, 1 - Math.exp(-dt * 6.5));
      currentLook.lerp(camState.lookTarget, 1 - Math.exp(-dt * 7.2));
      camera.lookAt(currentLook);

      // Update per-planet focus highlights & orbiting skill moons
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      let moonTagCursor = 0;

      planetHandles.forEach((ph, idx) => {
        const isActive = !isOverview && !isIntro && idx === activeIdx;
        const focusTarget = isActive ? 1.0 : isOverview ? 0.55 : 0.1;
        ph.pUniforms.uFocus.value = THREE.MathUtils.lerp(ph.pUniforms.uFocus.value, focusTarget, dt * 6);
        ph.atmoUniforms.uIntensity.value = THREE.MathUtils.lerp(
          ph.atmoUniforms.uIntensity.value,
          isActive ? 0.92 : isOverview ? 0.72 : 0.35,
          dt * 6
        );

        // Brighten active orbit track (or all tracks in Bird's-Eye Overview!)
        ph.orbitLine.material.opacity = THREE.MathUtils.lerp(
          ph.orbitLine.material.opacity,
          isActive ? 0.72 : isOverview ? 0.48 : isLight ? 0.22 : 0.16,
          dt * 6
        );
        ph.moonTrackMat.opacity = THREE.MathUtils.lerp(
          ph.moonTrackMat.opacity,
          isActive ? 0.34 : 0.06,
          dt * 6
        );

        // Animate orbiting moons around this planet
        ph.moons.forEach((m) => {
          const a = m.mAngle0 + elapsed * m.mSpeed;
          const rad = m.mRadius * (isActive ? 1.06 : 0.92);
          m.moonGroup.position.set(
            Math.cos(a) * rad,
            Math.sin(a) * rad * m.mIncl,
            Math.sin(a) * rad
          );
          m.moonGroup.rotation.y = elapsed * 1.4;
          const mScale = isActive ? 1.15 : 0.65;
          m.moonGroup.scale.setScalar(mScale);

          // Project 3D-to-2D moon labels ONLY for the currently focused planet!
          if (isActive && moonTagCursor < 8) {
            const el = moonTagRefs.current[moonTagCursor];
            if (el) {
              m.moonGroup.getWorldPosition(moonWorld);
              moonWorld.y += 0.22;
              moonWorld.project(camera);
              const inBounds =
                moonWorld.z < 1 &&
                moonWorld.x > -0.96 &&
                moonWorld.x < 0.96 &&
                moonWorld.y > -0.9 &&
                moonWorld.y < 0.92;
              if (inBounds) {
                const sx = (moonWorld.x * 0.5 + 0.5) * cw;
                const sy = (-moonWorld.y * 0.5 + 0.5) * ch;
                el.textContent = m.skillName;
                el.style.opacity = '0.92';
                el.style.borderColor = ph.dom.color;
                el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
              } else {
                el.style.opacity = '0';
              }
            }
            moonTagCursor++;
          }
        });

        // Project Bird's-Eye Overview planet map tags
        const pTag = planetTagRefs.current[idx];
        if (pTag) {
          if (isOverview || isIntro) {
            projVec.copy(ph.group.position);
            projVec.y += ph.dom.planetRadius + 0.85;
            projVec.project(camera);
            if (projVec.z < 1 && Math.abs(projVec.x) < 1.02 && Math.abs(projVec.y) < 1.02) {
              const sx = (projVec.x * 0.5 + 0.5) * cw;
              const sy = (-projVec.y * 0.5 + 0.5) * ch;
              pTag.style.opacity = isOverview ? '0.95' : '0.62';
              pTag.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
            } else {
              pTag.style.opacity = '0';
            }
          } else {
            pTag.style.opacity = '0';
          }
        }
      });

      // Animate glowing cross-domain resonance arcs in Bird's-Eye Overview
      const arcTargetOpacity = isOverview ? (isLight ? 0.36 : 0.42) : 0;
      arcPairs.forEach((arc) => {
        arc.mat.opacity = THREE.MathUtils.lerp(arc.mat.opacity, arcTargetOpacity, dt * 4.5);
        if (arc.mat.opacity > 0.01) {
          const pA = livePositions[arc.i];
          const pB = livePositions[arc.j];
          const midX = (pA.x + pB.x) * 0.5;
          const midZ = (pA.z + pB.z) * 0.5;
          const dist = pA.distanceTo(pB);
          const peakY = Math.min(2.8 + dist * 0.14, 7.5);
          for (let s = 0; s <= arc.segs; s++) {
            const t = s / arc.segs;
            const omt = 1 - t;
            // Quadratic Bezier arc over the ecliptic plane
            arc.posArr[s * 3] = omt * omt * pA.x + 2 * omt * t * midX + t * t * pB.x;
            arc.posArr[s * 3 + 1] = omt * omt * pA.y + 2 * omt * t * peakY + t * t * pB.y;
            arc.posArr[s * 3 + 2] = omt * omt * pA.z + 2 * omt * t * midZ + t * t * pB.z;
          }
          arc.geo.attributes.position.needsUpdate = true;
        }
      });

      // Hide unused moon tags
      for (let i = moonTagCursor; i < 8; i++) {
        const el = moonTagRefs.current[i];
        if (el) el.style.opacity = '0';
      }

      renderer.render(scene, camera);

      // Report phase/planet transitions to React HUD ONLY when phase or activeIndex changes
      const key = `${camState.phase}:${activeIdx}`;
      if (key !== lastReportedKey && phaseCbRef.current) {
        lastReportedKey = key;
        phaseCbRef.current({ phase: camState.phase, activeIndex: activeIdx });
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [liteMode, progressRef]);

  if (liteMode) return null;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full relative"
        aria-label="Interactive scroll-choreographed 3D solar system skill topology"
      />

      {/* Live Orbiting 3D Moon Skill Tags (visible while orbiting a planet) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden hidden sm:block">
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              moonTagRefs.current[i] = el;
            }}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className="absolute top-0 left-0 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase whitespace-nowrap bg-(--color-bg)/85 text-(--color-ink) border backdrop-blur-xs transition-opacity duration-200"
          />
        ))}
      </div>

      {/* Bird's-Eye Star Map Planet Callouts (clickable to fly straight to any planet!) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {skillDomains.map((dom, idx) => (
          <button
            key={dom.id}
            ref={(el) => {
              planetTagRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onJumpToPlanet?.(idx)}
            style={{
              opacity: 0,
              willChange: 'transform, opacity',
              borderColor: dom.color,
            }}
            className="pointer-events-auto absolute top-0 left-0 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase whitespace-nowrap bg-(--color-bg)/92 text-(--color-ink) border backdrop-blur-md cursor-pointer hover:scale-105 transition-transform"
          >
            <span style={{ color: dom.color }} className="font-bold mr-1">
              0{idx + 1}
            </span>
            {dom.label}
          </button>
        ))}
      </div>
    </div>
  );
}
