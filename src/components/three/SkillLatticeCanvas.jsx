import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { skillDomains } from '../../data/skills';

const NODE_HOLO_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const NODE_HOLO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uActive;
  uniform float uLightMode;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
    float fresnel = pow(1.0 - clamp(ndotv, 0.0, 1.0), 1.9);
    vec3 core = mix(vec3(0.08, 0.1, 0.14), vec3(0.16, 0.19, 0.25), uLightMode);
    vec3 col = mix(core, uColor, clamp(fresnel * 1.15 + uActive * 0.42, 0.0, 1.0));
    float alpha = clamp(0.32 + fresnel * 0.65 + uActive * 0.2, 0.25, 0.96);
    gl_FragColor = vec4(col, alpha);
  }
`;

function createDashedOrbitRing(radius, segments = 96, color = 0x3b4352) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 0.55) / segments) * Math.PI * 2;
    pts.push(Math.cos(a0) * radius, 0, Math.sin(a0) * radius, Math.cos(a1) * radius, 0, Math.sin(a1) * radius);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 });
  return new THREE.LineSegments(geo, mat);
}

export function SkillLatticeCanvas({
  activeDomainId = 'backend',
  theme = 'dark',
  liteMode = false,
  onSelectDomain,
}) {
  const mountRef = useRef(null);
  const labelRefs = useRef({});
  const activeIdRef = useRef(activeDomainId);
  const themeRef = useRef(theme);
  const selectRef = useRef(onSelectDomain);

  useEffect(() => {
    activeIdRef.current = activeDomainId;
  }, [activeDomainId]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    selectRef.current = onSelectDomain;
  }, [onSelectDomain]);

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
    const h = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
    camera.position.set(0, 1.35, 8.6);

    const root = new THREE.Group();
    scene.add(root);

    const disposables = [];

    // Calibrated outer precision sphere rings
    const ringH = createDashedOrbitRing(3.65, 96, 0x3b4352);
    const ringV = createDashedOrbitRing(3.65, 96, 0x3b4352);
    ringV.rotation.x = Math.PI / 2;
    const ringTilt = createDashedOrbitRing(2.55, 72, 0x38bdf8);
    ringTilt.rotation.z = 0.55;
    ringTilt.rotation.x = 0.35;
    ringTilt.material.opacity = 0.22;
    root.add(ringH, ringV, ringTilt);
    disposables.push(
      ringH.geometry,
      ringH.material,
      ringV.geometry,
      ringV.material,
      ringTilt.geometry,
      ringTilt.material
    );

    const nodeMap = new Map();
    const hitMeshes = [];

    // Smooth geodesic glass spheres + precision halo rings
    const sphereGeo = new THREE.IcosahedronGeometry(0.34, 2);
    const wireGeo = new THREE.IcosahedronGeometry(0.42, 1);
    const wireEdges = new THREE.EdgesGeometry(wireGeo);
    const haloGeo = new THREE.TorusGeometry(0.54, 0.014, 10, 48);
    haloGeo.rotateX(Math.PI / 2);
    const satGeo = new THREE.SphereGeometry(0.048, 10, 10);
    const hitGeo = new THREE.SphereGeometry(0.6, 12, 12);
    disposables.push(sphereGeo, wireGeo, wireEdges, haloGeo, satGeo, hitGeo);

    skillDomains.forEach((dom) => {
      const group = new THREE.Group();
      group.position.set(...dom.position);
      root.add(group);

      const col = new THREE.Color(dom.color);
      const uniforms = {
        uColor: { value: col.clone() },
        uActive: { value: 0.0 },
        uLightMode: { value: themeRef.current === 'light' ? 1.0 : 0.0 },
      };
      const holoMat = new THREE.ShaderMaterial({
        vertexShader: NODE_HOLO_VERT,
        fragmentShader: NODE_HOLO_FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
      });
      const edgeMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 });
      const haloMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 });
      const satMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 });
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      disposables.push(holoMat, edgeMat, haloMat, satMat, hitMat);

      const core = new THREE.Mesh(sphereGeo, holoMat);
      const wire = new THREE.LineSegments(wireEdges, edgeMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData = { domainId: dom.id };
      hitMeshes.push(hit);

      const satGroup = new THREE.Group();
      const satCount = Math.min(dom.chips.length, 6);
      for (let i = 0; i < satCount; i++) {
        const angle = (i / satCount) * Math.PI * 2;
        const sat = new THREE.Mesh(satGeo, satMat);
        sat.position.set(Math.cos(angle) * 0.54, 0, Math.sin(angle) * 0.54);
        satGroup.add(sat);
      }

      group.add(core, wire, halo, satGroup, hit);
      nodeMap.set(dom.id, { dom, group, core, wire, halo, haloMat, uniforms, edgeMat, satGroup, satMat });
    });

    // Cross-domain dependency edges + glowing travelling data pulses
    const edgeHandles = [];
    const seenPairs = new Set();
    skillDomains.forEach((dom) => {
      dom.connections.forEach((targetId) => {
        const pairKey = [dom.id, targetId].sort().join('--');
        if (seenPairs.has(pairKey)) return;
        seenPairs.add(pairKey);
        const target = skillDomains.find((d) => d.id === targetId);
        if (!target) return;

        const pA = new THREE.Vector3(...dom.position);
        const pB = new THREE.Vector3(...target.position);
        const geo = new THREE.BufferGeometry().setFromPoints([pA, pB]);
        const mat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.25,
        });
        const line = new THREE.Line(geo, mat);
        root.add(line);
        disposables.push(geo, mat);
        edgeHandles.push({ a: dom.id, b: targetId, pA, pB, mat });
      });
    });

    const pulseGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffe135 });
    const edgePulses = new THREE.InstancedMesh(pulseGeo, pulseMat, edgeHandles.length);
    root.add(edgePulses);
    disposables.push(pulseGeo, pulseMat);

    // Drag-rotate + click raycast
    let isDragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.25;
    let rotX = 0.14;
    let velY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);

    const onDown = (e) => {
      isDragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDist += Math.hypot(dx, dy);
        rotY += dx * 0.008;
        rotX = THREE.MathUtils.clamp(rotX + dy * 0.006, -0.75, 0.75);
        velY = dx * 0.002;
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
      }
    };
    const onUp = () => {
      isDragging = false;
    };
    const onClick = (e) => {
      if (dragDist > 8) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length && selectRef.current) {
        selectRef.current(hits[0].object.userData.domainId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('click', onClick);

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 380;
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

    const dummy = new THREE.Object3D();
    const worldVec = new THREE.Vector3();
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
      const activeId = activeIdRef.current;
      const activeDom = skillDomains.find((d) => d.id === activeId);
      const connectedSet = new Set(activeDom ? [activeId, ...activeDom.connections] : []);
      const activeCol = new THREE.Color(activeDom?.color || '#FFE135');

      if (!isDragging) {
        rotY += 0.14 * dt + velY;
        velY *= 0.92;
      }

      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, rotY, dt * 6);
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, rotX, dt * 6);

      ringH.material.color.setHex(isLight ? 0x94a3b8 : 0x3b4352);
      ringV.material.color.setHex(isLight ? 0x94a3b8 : 0x3b4352);
      pulseMat.color.lerp(activeCol, dt * 6);

      nodeMap.forEach((entry, id) => {
        const isActive = id === activeId;
        const isConnected = connectedSet.has(id);

        entry.uniforms.uLightMode.value = isLight ? 1.0 : 0.0;
        entry.uniforms.uActive.value = THREE.MathUtils.lerp(
          entry.uniforms.uActive.value,
          isActive ? 1.0 : isConnected ? 0.35 : 0.0,
          dt * 6
        );

        const targetScale = isActive ? 1.38 : isConnected ? 1.04 : 0.78;
        entry.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), dt * 6);
        entry.edgeMat.opacity = isActive ? 0.95 : isConnected ? 0.55 : 0.18;
        entry.haloMat.opacity = isActive ? 0.9 : isConnected ? 0.35 : 0.1;
        entry.satMat.opacity = isActive ? 1.0 : isConnected ? 0.6 : 0.16;

        entry.wire.rotation.y += dt * (isActive ? 1.1 : 0.35);
        entry.wire.rotation.x -= dt * 0.25;
        entry.satGroup.rotation.y -= dt * (isActive ? 1.25 : 0.38);
      });

      edgeHandles.forEach((edge, i) => {
        const linked = edge.a === activeId || edge.b === activeId;
        edge.mat.color.lerp(
          linked ? activeCol : new THREE.Color(isLight ? 0x94a3b8 : 0x334155),
          dt * 6
        );
        edge.mat.opacity = THREE.MathUtils.lerp(edge.mat.opacity, linked ? 0.88 : 0.14, dt * 6);

        if (linked) {
          const t = (elapsed * 0.55 + i * 0.19) % 1;
          dummy.position.lerpVectors(edge.pA, edge.pB, t);
          dummy.scale.setScalar(1.0);
        } else {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(0.001);
        }
        dummy.updateMatrix();
        edgePulses.setMatrixAt(i, dummy.matrix);
      });
      edgePulses.instanceMatrix.needsUpdate = true;

      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);

      // Update projected 3D node HUD tags
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      root.updateMatrixWorld();
      nodeMap.forEach((entry, id) => {
        const el = labelRefs.current[id];
        if (!el) return;
        entry.group.getWorldPosition(worldVec);
        worldVec.y += 0.52;
        worldVec.project(camera);
        const sx = (worldVec.x * 0.5 + 0.5) * cw;
        const sy = (-worldVec.y * 0.5 + 0.5) * ch;
        const isActive = id === activeId;
        const isConn = connectedSet.has(id);
        el.style.opacity = isActive ? '1' : isConn ? '0.82' : '0.32';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
        el.style.zIndex = isActive ? '20' : isConn ? '10' : '1';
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [liteMode]);

  if (liteMode) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center blueprint-grid p-6 text-center">
        <span className="font-mono text-[10px] tracking-[0.22em] text-(--color-ink-muted) uppercase">
          // 3D TOPOLOGY LATTICE [LITE MODE]
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <div
        ref={mountRef}
        className="w-full h-full relative touch-pan-y"
        aria-label="Interactive 3D skill architecture graph"
      />
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {skillDomains.map((dom) => {
          const isActive = dom.id === activeDomainId;
          return (
            <button
              key={dom.id}
              ref={(el) => {
                labelRefs.current[dom.id] = el;
              }}
              type="button"
              onClick={() => onSelectDomain?.(dom.id)}
              style={{
                opacity: 0,
                willChange: 'transform, opacity',
                borderColor: isActive ? dom.color : undefined,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.14em] uppercase whitespace-nowrap border backdrop-blur-sm cursor-pointer transition-colors ${
                isActive
                  ? 'bg-(--color-bg)/95 text-(--color-ink) font-bold'
                  : 'bg-(--color-surface-glass) text-(--color-ink-secondary) border-(--color-border)'
              }`}
            >
              {dom.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
