import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const CAMERA_PRESETS = {
  orbital: { pos: new THREE.Vector3(0.4, 4.4, 11.4), look: new THREE.Vector3(1.1, 0.5, 0) },
  topo: { pos: new THREE.Vector3(0.0, 12.2, 5.2), look: new THREE.Vector3(0.6, -0.4, 0) },
  iso: { pos: new THREE.Vector3(-6.2, 5.6, 8.8), look: new THREE.Vector3(1.4, 0.3, -0.5) },
};

const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPing;
  uniform float uPingStrength;
  varying float vElev;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  float ridgeHeight(vec2 p) {
    float h = 0.0;
    h += sin(p.x * 0.28 + uTime * 0.14) * cos(p.y * 0.24 - uTime * 0.10) * 1.15;
    h += sin(p.x * 0.62 - p.y * 0.48 + 1.4) * 0.52;
    h += cos(p.x * 1.15 + p.y * 0.92 - uTime * 0.08) * 0.22;
    float r = length(p - vec2(2.4, -0.8));
    // Sculpt an amphitheater basin beneath the orbital core
    h += exp(-r * r * 0.04) * -0.95;
    // Outer ridge lift
    float rim = smoothstep(5.0, 13.5, length(p));
    h += rim * 1.65;
    return h;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float elev = ridgeHeight(pos.xz);

    // Subtle ripple around cursor raycast ping
    float dPing = length(pos.xz - uPing);
    float ripple = sin(dPing * 3.8 - uTime * 5.0) * exp(-dPing * 0.45) * 0.18 * uPingStrength;
    pos.y += elev + ripple;

    vElev = pos.y;
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  uniform vec2 uPing;
  uniform float uPingStrength;
  varying float vElev;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    // Anti-aliased topographic contour isolines
    float majorStep = 0.55;
    float minorStep = 0.1375;

    float majorCoord = vElev / majorStep;
    float majorLine = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), 0.0001);
    float majorMask = 1.0 - min(majorLine, 1.0);

    float minorCoord = vElev / minorStep;
    float minorLine = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), 0.0001);
    float minorMask = (1.0 - min(minorLine, 1.0)) * 0.35;

    // Fine architectural coordinate grid
    vec2 gCoord = vWorldPos.xz * 0.65;
    vec2 gDeriv = max(fwidth(gCoord), vec2(0.0001));
    vec2 gDist = abs(fract(gCoord - 0.5) - 0.5) / gDeriv;
    float gridMask = (1.0 - min(min(gDist.x, gDist.y), 1.0)) * 0.24;

    // Expanding 360-degree radar sweep pulse from orbital anchor
    vec2 anchor = vec2(2.4, -0.8);
    float distFromAnchor = length(vWorldPos.xz - anchor);
    float waveRadius = mod(uTime * 3.1, 18.0);
    float sweepBand = smoothstep(1.3, 0.0, abs(distFromAnchor - waveRadius));
    float sweepTrail = smoothstep(3.5, 0.0, waveRadius - distFromAnchor) * step(distFromAnchor, waveRadius) * 0.18;

    // Interactive cursor ground-ping ring
    float dPing = length(vWorldPos.xz - uPing);
    float pingRing = smoothstep(0.14, 0.0, abs(dPing - (0.6 + fract(uTime * 0.9) * 1.4))) * uPingStrength;
    float pingCore = smoothstep(0.45, 0.0, dPing) * 0.55 * uPingStrength;

    // Palette reactive to Dark Obsidian vs Light Paper Blueprint
    vec3 darkBase = vec3(0.043, 0.047, 0.055);
    vec3 lightBase = vec3(0.945, 0.953, 0.961);
    vec3 baseCol = mix(darkBase, lightBase, uLightMode);

    vec3 darkContour = vec3(0.32, 0.37, 0.45);
    vec3 lightContour = vec3(0.15, 0.18, 0.22);
    vec3 contourCol = mix(darkContour, lightContour, uLightMode);

    vec3 signalYellow = mix(vec3(1.0, 0.882, 0.208), vec3(0.84, 0.68, 0.0), uLightMode);
    vec3 dataCyan = mix(vec3(0.22, 0.74, 0.97), vec3(0.01, 0.52, 0.78), uLightMode);

    float lineIntensity = clamp(majorMask * 0.72 + minorMask + gridMask, 0.0, 1.0);
    vec3 col = mix(baseCol, contourCol, lineIntensity);

    // Highlight peaks subtly with cyan telemetry tint
    float peakMask = smoothstep(0.8, 2.3, vElev);
    col = mix(col, dataCyan, peakMask * majorMask * 0.55);

    // Radar sweep illuminates contours brilliantly
    col = mix(col, signalYellow, sweepBand * (0.25 + majorMask * 0.75 + gridMask * 0.5));
    col += signalYellow * sweepTrail * (0.18 + majorMask * 0.5);

    // Cursor ground ping
    col = mix(col, dataCyan, clamp(pingRing * 0.85 + pingCore * 0.45, 0.0, 1.0));

    // Radial edge fade into scene background
    float edgeFade = 1.0 - smoothstep(8.5, 16.5, length(vWorldPos.xz));
    float alpha = clamp((lineIntensity * 0.9 + sweepBand * 0.8 + pingRing + pingCore + 0.06) * edgeFade, 0.0, 0.96);

    gl_FragColor = vec4(col, alpha);
  }
`;

const CORE_VERTEX = /* glsl */ `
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

const CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    float fresnel = pow(1.0 - clamp(dot(vNormal, vViewDir), 0.0, 1.0), 2.4);
    float scan = smoothstep(0.82, 1.0, sin(vLocalPos.y * 16.0 - uTime * 3.2) * 0.5 + 0.5);

    vec3 bodyCol = mix(vec3(0.08, 0.095, 0.12), vec3(0.16, 0.18, 0.22), uLightMode);
    vec3 rimCol = mix(vec3(1.0, 0.882, 0.208), vec3(0.95, 0.76, 0.02), uLightMode);
    vec3 cyanCol = vec3(0.22, 0.74, 0.97);

    vec3 col = bodyCol + rimCol * fresnel * 1.15 + cyanCol * scan * 0.28;
    gl_FragColor = vec4(col, 0.94);
  }
`;

function createCalibratedRing(radius, segments = 96, tickEvery = 4, color = 0xffe135) {
  const positions = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 0.62) / segments) * Math.PI * 2;
    positions.push(
      Math.cos(a0) * radius,
      0,
      Math.sin(a0) * radius,
      Math.cos(a1) * radius,
      0,
      Math.sin(a1) * radius
    );
    if (i % tickEvery === 0) {
      const inner = i % (tickEvery * 3) === 0 ? radius - 0.24 : radius - 0.11;
      positions.push(
        Math.cos(a0) * inner,
        0,
        Math.sin(a0) * inner,
        Math.cos(a0) * (radius + 0.06),
        0,
        Math.sin(a0) * (radius + 0.06)
      );
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 });
  return new THREE.LineSegments(geo, mat);
}

export function TalosOrbitalCanvas({ theme = 'dark', preset = 'orbital', liteMode = false, scrollExitRef, onTelemetry }) {
  const mountRef = useRef(null);
  const presetRef = useRef(preset);
  const themeRef = useRef(theme);
  const telemetryRef = useRef(onTelemetry);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    telemetryRef.current = onTelemetry;
  }, [onTelemetry]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || liteMode) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.copy(CAMERA_PRESETS[presetRef.current]?.pos || CAMERA_PRESETS.orbital.pos);
    const currentLook = (CAMERA_PRESETS[presetRef.current]?.look || CAMERA_PRESETS.orbital.look).clone();
    camera.lookAt(currentLook);

    // ─── PROCEDURAL TOPOGRAPHIC TERRAIN ─────────────────────────────
    const terrainGeo = new THREE.PlaneGeometry(34, 34, 128, 128);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
      uPing: { value: new THREE.Vector2(2.4, -0.8) },
      uPingStrength: { value: 0.0 },
    };
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: terrainUniforms,
      transparent: true,
      depthWrite: false,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.y = -1.65;
    scene.add(terrainMesh);

    // Invisible raycast plane for silky ground ping
    const rayPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.65);

    // ─── ORBITAL GIMBAL RIG (RIGHT FOCAL ANCHOR) ────────────────────
    const rigGroup = new THREE.Group();
    rigGroup.position.set(2.45, 0.85, -0.8);
    scene.add(rigGroup);

    // Core faceted polyhedron with Fresnel scanline shader
    const coreGeo = new THREE.IcosahedronGeometry(1.02, 1);
    const coreUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
    };
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      uniforms: coreUniforms,
      transparent: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rigGroup.add(coreMesh);

    // Wireframe outer shell
    const shellGeo = new THREE.IcosahedronGeometry(1.24, 1);
    const shellEdges = new THREE.EdgesGeometry(shellGeo);
    const shellMat = new THREE.LineBasicMaterial({
      color: 0xffe135,
      transparent: true,
      opacity: 0.55,
    });
    const shellWire = new THREE.LineSegments(shellEdges, shellMat);
    rigGroup.add(shellWire);

    // Calibrated orbital rings
    const outerRing = createCalibratedRing(2.55, 96, 4, 0xffe135);
    outerRing.rotation.x = 0.42;
    outerRing.rotation.z = -0.22;
    rigGroup.add(outerRing);

    const midRing = createCalibratedRing(1.92, 72, 6, 0x38bdf8);
    midRing.rotation.x = -0.68;
    midRing.rotation.z = 0.35;
    rigGroup.add(midRing);

    const innerTorusGeo = new THREE.TorusGeometry(1.56, 0.015, 8, 96);
    const innerTorusMat = new THREE.MeshBasicMaterial({
      color: 0xff7a2f,
      transparent: true,
      opacity: 0.65,
    });
    const innerTorus = new THREE.Mesh(innerTorusGeo, innerTorusMat);
    innerTorus.rotation.x = Math.PI / 2.2;
    rigGroup.add(innerTorus);

    // Orbiting signal beacons on outer ring
    const beaconGeo = new THREE.OctahedronGeometry(0.085, 0);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffe135 });
    const beacons = [0, 2.1, 4.2].map((angle) => {
      const m = new THREE.Mesh(beaconGeo, beaconMat);
      m.position.set(Math.cos(angle) * 2.55, 0, Math.sin(angle) * 2.55);
      outerRing.add(m);
      return m;
    });

    // Vertical laser plumb line anchoring rig to terrain
    const plumbGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -1.25, 0),
      new THREE.Vector3(0, -2.6, 0),
    ]);
    const plumbMat = new THREE.LineBasicMaterial({
      color: 0xffe135,
      transparent: true,
      opacity: 0.45,
    });
    const plumbLine = new THREE.Line(plumbGeo, plumbMat);
    rigGroup.add(plumbLine);

    // ─── SURVEY PYLONS ON TERRAIN ───────────────────────────────────
    const pylonCoords = [
      [-4.2, -2.5],
      [-2.1, 3.6],
      [6.4, -3.2],
      [5.8, 3.0],
      [-5.6, 2.2],
    ];
    const pylonGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.35, 6);
    const pylonMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
    });
    const pylonTipGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const pylonTipMat = new THREE.MeshBasicMaterial({ color: 0xff7a2f });
    const pylonGroup = new THREE.Group();
    pylonCoords.forEach(([px, pz]) => {
      const stick = new THREE.Mesh(pylonGeo, pylonMat);
      stick.position.set(px, -0.95, pz);
      const tip = new THREE.Mesh(pylonTipGeo, pylonTipMat);
      tip.position.set(px, -0.22, pz);
      pylonGroup.add(stick, tip);
    });
    scene.add(pylonGroup);

    // ─── INSTANCED TELEMETRY PARTICLES ──────────────────────────────
    const particleCount = 260;
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(particleCount * 3);
    const partSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      partPos[i * 3] = (Math.random() - 0.5) * 20;
      partPos[i * 3 + 1] = Math.random() * 6.5 - 1.5;
      partPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      partSpeeds[i] = 0.12 + Math.random() * 0.32;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0xffe135,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // ─── POINTER PARALLAX, DRAG ORBIT & RAYCAST PING ────────────────
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const hitPoint = new THREE.Vector3();
    let pointerActive = false;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let targetYaw = 0;
    let targetPitch = 0;

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      pointerActive = true;

      if (isDragging) {
        targetYaw -= (e.clientX - prevX) * 0.0045;
        targetPitch = THREE.MathUtils.clamp(targetPitch + (e.clientY - prevY) * 0.003, -0.35, 0.45);
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointerActive = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    container.addEventListener('pointerleave', onPointerLeave);

    // ─── RESIZE & VIEWPORT VISIBILITY PAUSE ─────────────────────────
    const resizeObs = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    let inViewport = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    // ─── RENDER LOOP ────────────────────────────────────────────────
    const clock = new THREE.Clock();
    let animId = 0;
    let lastTelemetryTs = 0;
    let frameCount = 0;
    let fpsAccum = 0;
    let currentFps = 60;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!inViewport) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      frameCount++;
      fpsAccum += dt;
      if (fpsAccum >= 0.5) {
        currentFps = Math.round(frameCount / fpsAccum);
        frameCount = 0;
        fpsAccum = 0;
      }

      // Sync theme uniforms smoothly
      const targetLight = themeRef.current === 'light' ? 1.0 : 0.0;
      terrainUniforms.uLightMode.value = THREE.MathUtils.lerp(
        terrainUniforms.uLightMode.value,
        targetLight,
        dt * 6
      );
      coreUniforms.uLightMode.value = terrainUniforms.uLightMode.value;
      terrainUniforms.uTime.value = elapsed;
      coreUniforms.uTime.value = elapsed;

      // Update material hues for light vs dark mode
      const isLight = themeRef.current === 'light';
      shellMat.color.setHex(isLight ? 0x16191d : 0xffe135);
      outerRing.material.color.setHex(isLight ? 0x16191d : 0xffe135);
      midRing.material.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
      partMat.color.setHex(isLight ? 0x16191d : 0xffe135);
      partMat.opacity = isLight ? 0.32 : 0.55;

      // Animate orbital core & rings
      coreMesh.rotation.y = elapsed * 0.28;
      coreMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.22;
      shellWire.rotation.y = -elapsed * 0.18;
      shellWire.rotation.z = elapsed * 0.12;
      outerRing.rotation.y = elapsed * 0.24;
      midRing.rotation.y = -elapsed * 0.36;
      innerTorus.rotation.z = elapsed * 0.42;
      rigGroup.position.y = 0.85 + Math.sin(elapsed * 1.1) * 0.14;

      beacons.forEach((b, idx) => {
        b.rotation.y = elapsed * 2.0 + idx;
      });

      // Drift telemetry dust upward
      const posAttr = partGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + partSpeeds[i] * dt;
        if (y > 5.2) y = -1.4;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      // Ground ping raycast
      if (pointerActive && Math.abs(pointerNdc.x) <= 1 && Math.abs(pointerNdc.y) <= 1) {
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(rayPlane, hitPoint)) {
          terrainUniforms.uPing.value.lerp(new THREE.Vector2(hitPoint.x, hitPoint.z), dt * 9);
          terrainUniforms.uPingStrength.value = THREE.MathUtils.lerp(
            terrainUniforms.uPingStrength.value,
            1.0,
            dt * 5
          );
        }
      } else {
        terrainUniforms.uPingStrength.value = THREE.MathUtils.lerp(
          terrainUniforms.uPingStrength.value,
          0.0,
          dt * 3
        );
      }

      // Smooth preset camera + subtle drag & parallax
      dragYaw = THREE.MathUtils.lerp(dragYaw, targetYaw, dt * 5);
      dragPitch = THREE.MathUtils.lerp(dragPitch, targetPitch, dt * 5);

      const activePreset = CAMERA_PRESETS[presetRef.current] || CAMERA_PRESETS.orbital;
      const scrollExit = scrollExitRef?.current || 0;
      const offset = activePreset.pos.clone().sub(activePreset.look);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta += dragYaw + (pointerActive ? pointerNdc.x * 0.12 : 0) + scrollExit * 0.28;
      spherical.phi = THREE.MathUtils.clamp(
        spherical.phi + dragPitch - (pointerActive ? pointerNdc.y * 0.06 : 0) - scrollExit * 0.22,
        0.34,
        1.32
      );
      spherical.radius = Math.max(4.5, spherical.radius - scrollExit * 3.4);
      const lookPoint = activePreset.look.clone().add(new THREE.Vector3(0, -scrollExit * 1.45, 0));
      const desiredPos = new THREE.Vector3().setFromSpherical(spherical).add(lookPoint);

      camera.position.lerp(desiredPos, Math.min(dt * 4.2, 1));
      currentLook.lerp(lookPoint, Math.min(dt * 4.5, 1));
      camera.lookAt(currentLook);

      renderer.render(scene, camera);

      // Throttled telemetry report (~6Hz)
      if (telemetryRef.current && elapsed - lastTelemetryTs > 0.16) {
        lastTelemetryTs = elapsed;
        const az = (((spherical.theta * 180) / Math.PI) % 360 + 360) % 360;
        const el = 90 - (spherical.phi * 180) / Math.PI;
        telemetryRef.current({
          azimuth: az.toFixed(1).padStart(5, '0'),
          elevation: el.toFixed(1).padStart(4, '0'),
          gridX: terrainUniforms.uPing.value.x.toFixed(2),
          gridZ: terrainUniforms.uPing.value.y.toFixed(2),
          fps: currentFps,
        });
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      resizeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointerleave', onPointerLeave);

      terrainGeo.dispose();
      terrainMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellEdges.dispose();
      shellMat.dispose();
      outerRing.geometry.dispose();
      outerRing.material.dispose();
      midRing.geometry.dispose();
      midRing.material.dispose();
      innerTorusGeo.dispose();
      innerTorusMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      plumbGeo.dispose();
      plumbMat.dispose();
      pylonGeo.dispose();
      pylonMat.dispose();
      pylonTipGeo.dispose();
      pylonTipMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [liteMode]);

  if (liteMode) {
    return (
      <div
        className="absolute inset-0 pointer-events-none blueprint-grid opacity-60"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 cursor-grab active:cursor-grabbing touch-pan-y"
      aria-label="Interactive 3D topographic orbital survey visualization"
    />
  );
}
