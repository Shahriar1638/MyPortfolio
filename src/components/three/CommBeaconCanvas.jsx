import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// ─── GLSL: EXPANDING VOLUMETRIC SIGNAL SHOCKWAVE DISC ───────────────────────
const WAVE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WAVE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  varying vec2 vUv;

  void main() {
    float r = length(vUv);
    if (r > 1.0) discard;

    // 3 staggered expanding transmission rings
    float w1 = fract(uTime * 0.34);
    float w2 = fract(uTime * 0.34 + 0.33);
    float w3 = fract(uTime * 0.34 + 0.66);

    float ring1 = smoothstep(0.035, 0.0, abs(r - w1)) * (1.0 - w1);
    float ring2 = smoothstep(0.035, 0.0, abs(r - w2)) * (1.0 - w2);
    float ring3 = smoothstep(0.035, 0.0, abs(r - w3)) * (1.0 - w3);

    // Subtle radar sweep
    float angle = atan(vUv.y, vUv.x);
    float sweepA = mod(-uTime * 1.15, 6.283185) - 3.141592;
    float diff = mod(angle - sweepA + 6.283185, 6.283185);
    float sweep = smoothstep(0.85, 0.0, diff) * (1.0 - r) * 0.35;

    float staticRing = smoothstep(0.015, 0.0, abs(r - 0.96)) * 0.32 +
                       smoothstep(0.012, 0.0, abs(r - 0.52)) * 0.22;

    vec3 signal = mix(vec3(1.0, 0.882, 0.208), vec3(0.85, 0.64, 0.0), uLightMode);
    vec3 cyan = mix(vec3(0.22, 0.74, 0.97), vec3(0.02, 0.52, 0.78), uLightMode);

    float waveSum = clamp(ring1 + ring2 + ring3, 0.0, 1.0);
    vec3 col = mix(cyan, signal, clamp(waveSum * 1.2 + sweep, 0.0, 1.0));
    float alpha = clamp((waveSum * 0.85 + sweep + staticRing) * (1.0 - smoothstep(0.82, 1.0, r)), 0.0, 0.9);
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ─── GLSL: FRESNEL RELAY CORE SHADER ────────────────────────────────────────
const CORE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_FRAG = /* glsl */ `
  uniform float uLightMode;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float f = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0), 2.0);
    vec3 base = mix(vec3(0.08, 0.1, 0.14), vec3(0.18, 0.21, 0.27), uLightMode);
    vec3 rim = mix(vec3(1.0, 0.882, 0.208), vec3(0.88, 0.66, 0.0), uLightMode);
    gl_FragColor = vec4(mix(base, rim, f), 0.92);
  }
`;

function createSegmentedArc(radius, segments = 72, color = 0xffe135) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 0.58) / segments) * Math.PI * 2;
    pts.push(Math.cos(a0) * radius, 0, Math.sin(a0) * radius, Math.cos(a1) * radius, 0, Math.sin(a1) * radius);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.65 });
  return new THREE.LineSegments(geo, mat);
}

export function CommBeaconCanvas({ theme = 'dark', liteMode = false }) {
  const mountRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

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

    const w = container.clientWidth || 420;
    const h = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    camera.position.set(0, 3.3, 6.2);
    camera.lookAt(0, 0.2, 0);

    const disposables = [];

    // Expanding Signal Wave Disc on base plane
    const waveGeo = new THREE.PlaneGeometry(6.8, 6.8);
    waveGeo.rotateX(-Math.PI / 2);
    const waveUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
    };
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: WAVE_VERT,
      fragmentShader: WAVE_FRAG,
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const waveDisc = new THREE.Mesh(waveGeo, waveMat);
    waveDisc.position.y = -0.85;
    scene.add(waveDisc);
    disposables.push(waveGeo, waveMat);

    // Relay Beacon Assembly
    const rig = new THREE.Group();
    scene.add(rig);

    const coreGeo = new THREE.OctahedronGeometry(0.68, 1);
    const coreUniforms = { uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 } };
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      uniforms: coreUniforms,
      transparent: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.y = 0.55;
    rig.add(coreMesh);

    const cageGeo = new THREE.OctahedronGeometry(0.95, 0);
    const cageEdges = new THREE.EdgesGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({ color: 0xffe135, transparent: true, opacity: 0.78 });
    const cageWire = new THREE.LineSegments(cageEdges, cageMat);
    cageWire.position.y = 0.55;
    rig.add(cageWire);

    // Twin rotating orbital relay rings
    const ring1 = createSegmentedArc(1.62, 64, 0xffe135);
    ring1.position.y = 0.55;
    ring1.rotation.x = 0.42;
    const ring2 = createSegmentedArc(2.05, 72, 0x38bdf8);
    ring2.position.y = 0.55;
    ring2.rotation.x = -0.52;
    ring2.rotation.z = 0.3;
    rig.add(ring1, ring2);

    // Vertical laser transmission mast
    const mastGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.85, 0),
      new THREE.Vector3(0, 2.35, 0),
    ]);
    const mastMat = new THREE.LineBasicMaterial({ color: 0xffe135, transparent: true, opacity: 0.55 });
    rig.add(new THREE.Line(mastGeo, mastMat));

    // Rising uplink signal particles
    const pCount = 48;
    const pPos = new Float32Array(pCount * 3);
    const pSpeeds = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.12 + Math.random() * 1.45;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = -0.8 + Math.random() * 3.0;
      pPos[i * 3 + 2] = Math.sin(a) * r;
      pSpeeds[i] = 0.35 + Math.random() * 0.55;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffe135,
      size: 0.06,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    disposables.push(
      coreGeo,
      coreMat,
      cageGeo,
      cageEdges,
      cageMat,
      ring1.geometry,
      ring1.material,
      ring2.geometry,
      ring2.material,
      mastGeo,
      mastMat,
      pGeo,
      pMat
    );

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObs.observe(container);

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!inView) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const isLight = themeRef.current === 'light';

      waveUniforms.uTime.value = elapsed;
      waveUniforms.uLightMode.value = THREE.MathUtils.lerp(
        waveUniforms.uLightMode.value,
        isLight ? 1.0 : 0.0,
        dt * 6
      );
      coreUniforms.uLightMode.value = waveUniforms.uLightMode.value;

      cageMat.color.setHex(isLight ? 0x16191d : 0xffe135);
      ring1.material.color.setHex(isLight ? 0x16191d : 0xffe135);
      ring2.material.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
      pMat.color.setHex(isLight ? 0x16191d : 0xffe135);

      coreMesh.rotation.y = elapsed * 0.55;
      coreMesh.rotation.x = Math.sin(elapsed * 0.7) * 0.25;
      cageWire.rotation.y = -elapsed * 0.35;
      ring1.rotation.y = elapsed * 0.42;
      ring2.rotation.y = -elapsed * 0.3;
      rig.position.y = Math.sin(elapsed * 1.4) * 0.08;

      const attr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i++) {
        let y = attr.getY(i) + pSpeeds[i] * dt;
        if (y > 2.2) y = -0.85;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObs.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [liteMode]);

  if (liteMode) {
    return (
      <div className="w-full h-full blueprint-grid flex items-center justify-center">
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-(--color-ink-muted)">
          // COMM RELAY STANDBY
        </span>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative"
      aria-label="Interactive 3D communications relay beacon"
    />
  );
}
