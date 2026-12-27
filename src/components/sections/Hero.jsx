import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Download, Mail, Phone, ArrowRight, Compass, Layers3, ScanLine, Check } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { TalosOrbitalCanvas } from '../three/TalosOrbitalCanvas';

gsap.registerPlugin(ScrollTrigger);

const CAMERA_MODES = [
  { id: 'orbital', label: 'ORBITAL', icon: Compass },
  { id: 'topo', label: 'TOPO-SCAN', icon: ScanLine },
  { id: 'iso', label: 'ISOMETRIC', icon: Layers3 },
];

export function Hero({ theme, liteMode }) {
  const sectionRef = useRef(null);
  const hudContentRef = useRef(null);
  const scrollExitRef = useRef(0);
  const [camPreset, setCamPreset] = useState('orbital');
  const [copiedKey, setCopiedKey] = useState(null);
  const [telemetry, setTelemetry] = useState({
    azimuth: '024.0',
    elevation: '21.5',
    gridX: '2.40',
    gridZ: '-0.80',
    fps: 60,
  });

  const handleTelemetry = useCallback((next) => {
    setTelemetry(next);
  }, []);

  // GSAP ScrollTrigger camera dive & HUD peel as user transitions into SYS-01
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || liteMode) {
      scrollExitRef.current = 0;
      return;
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.75,
        onUpdate: (self) => {
          scrollExitRef.current = self.progress;
        },
      });

      if (hudContentRef.current) {
        gsap.to(hudContentRef.current, {
          y: -52,
          opacity: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: '12% top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
    }, el);

    return () => {
      ctx.revert();
      scrollExitRef.current = 0;
    };
  }, [liteMode]);

  const copyContact = (key, value) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100dvh] w-full overflow-hidden flex items-center pt-14 bg-(--color-bg)"
    >
      {/* Interactive Full-Bleed Three.js Topographic & Orbital Scene */}
      <TalosOrbitalCanvas
        theme={theme}
        preset={camPreset}
        liteMode={liteMode}
        scrollExitRef={scrollExitRef}
        onTelemetry={handleTelemetry}
      />

      {/* Directional Readability Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(95deg, rgba(11,12,14,0.92) 0%, rgba(11,12,14,0.72) 44%, rgba(11,12,14,0.12) 78%, rgba(11,12,14,0.35) 100%)'
              : 'linear-gradient(95deg, rgba(245,246,247,0.94) 0%, rgba(245,246,247,0.76) 44%, rgba(245,246,247,0.14) 78%, rgba(245,246,247,0.32) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Giant Architectural Ghost Index */}
      <div
        className="absolute right-8 top-20 pointer-events-none select-none hidden xl:block"
        aria-hidden="true"
      >
        <span
          className="font-display font-extrabold text-[150px] leading-none tracking-[-0.04em] uppercase"
          style={{ color: 'var(--ghost-ink)' }}
        >
          SYS·00
        </span>
      </div>

      {/* Main Content Grid */}
      <div
        ref={hudContentRef}
        className="relative z-10 max-w-screen-xl mx-auto px-6 md:px-12 py-16 w-full pointer-events-none"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left Primary Identity HUD Zone */}
          <div className="lg:col-span-7 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 px-3 py-1 mb-6 border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-(--color-accent)" />
              <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-(--color-ink-secondary)">
                // OPERATOR PROTOCOL · FULL-STACK &amp; AI SYSTEMS
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-extrabold text-[56px] sm:text-[72px] lg:text-[88px] leading-[0.9] tracking-[-0.01em] uppercase text-(--color-ink)"
            >
              MD SHAHRIAR
              <br />
              <span className="text-(--color-accent)">HOSSAIN</span>
            </motion.h1>

            {/* Signal Rail */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="origin-left h-[3px] w-full max-w-lg bg-(--color-accent) my-5 relative"
            >
              <span className="absolute right-0 -top-1 w-2.5 h-2.5 bg-(--color-amber)" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="font-body text-[15px] sm:text-[16px] text-(--color-ink-secondary) max-w-xl leading-relaxed mb-6"
            >
              Software Engineer building{' '}
              <strong className="text-(--color-ink) font-medium">
                production backend architectures
              </strong>
              ,{' '}
              <strong className="text-(--color-ink) font-medium">
                guardrailed autonomous AI agents
              </strong>
              , and{' '}
              <strong className="text-(--color-ink) font-medium">
                full-stack cloud platforms
              </strong>
              —from system specification and UI craft to deployment and self-healing operations.
            </motion.p>

            {/* Structured Endfield Telemetry Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="grid grid-cols-2 sm:grid-cols-4 border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-sm max-w-xl mb-8 divide-y sm:divide-y-0 sm:divide-x divide-(--color-border)"
            >
              {[
                { k: 'DISCIPLINE', v: 'BACKEND · AI · FS' },
                { k: 'DEGREE', v: 'B.SC. CS (2026)' },
                { k: 'DEPLOYED', v: '7 PROD · 6 R&D' },
                { k: 'BASE', v: 'DHAKA, BD' },
              ].map((cell) => (
                <div key={cell.k} className="px-3.5 py-2.5">
                  <span className="block font-mono text-[9px] tracking-[0.2em] text-(--color-ink-muted) uppercase">
                    {cell.k}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-(--color-ink) tabular-nums">
                    {cell.v}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Primary & Secondary Action Cluster */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36 }}
              className="flex flex-wrap items-center gap-3"
            >
              <a
                href="#projects"
                className="clip-chamfer-sm inline-flex items-center gap-2.5 px-6 py-3 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition-colors"
              >
                EXPLORE ARCHIVES
                <ArrowRight size={14} strokeWidth={2.5} />
              </a>

              <a
                href="#ai-lifecycle"
                className="clip-chamfer-sm inline-flex items-center gap-2 px-5 py-3 border border-(--color-border-mid) bg-(--color-surface-glass) hover:border-(--color-accent) text-(--color-ink) font-mono text-[11px] font-semibold tracking-[0.15em] uppercase transition-colors backdrop-blur-sm"
              >
                AI ENGINEERING SDLC
              </a>

              <a
                href={`${import.meta.env.BASE_URL}MD_Shahriar_Hossain_cv.pdf`}
                download
                className="inline-flex items-center gap-2 px-4 py-3 border border-(--color-border) bg-(--color-bg)/70 hover:border-(--color-ink) text-(--color-ink-secondary) hover:text-(--color-ink) font-mono text-[11px] tracking-[0.14em] uppercase transition-colors"
              >
                <Download size={13} /> CV
              </a>

              <button
                type="button"
                onClick={() => copyContact('email', 'shafim1638@gmail.com')}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 border border-(--color-border) bg-(--color-bg)/70 hover:border-(--color-accent) text-(--color-ink-secondary) hover:text-(--color-ink) font-mono text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                {copiedKey === 'email' ? (
                  <Check size={13} className="text-(--color-ok)" />
                ) : (
                  <Mail size={13} />
                )}
                {copiedKey === 'email' ? 'COPIED' : 'EMAIL'}
              </button>

              <button
                type="button"
                onClick={() => copyContact('phone', '+8801906127394')}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 border border-(--color-border) bg-(--color-bg)/70 hover:border-(--color-accent) text-(--color-ink-secondary) hover:text-(--color-ink) font-mono text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer"
              >
                {copiedKey === 'phone' ? (
                  <Check size={13} className="text-(--color-ok)" />
                ) : (
                  <>
                    <FaWhatsapp size={13} />
                    <Phone size={12} />
                  </>
                )}
                {copiedKey === 'phone' ? 'COPIED' : 'PHONE'}
              </button>
            </motion.div>
          </div>

          {/* Right Bottom 3D Viewport Instrument Cluster */}
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end gap-3 pointer-events-auto">
            {!liteMode && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.42 }}
                className="tactical-frame border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md p-3.5 w-full sm:w-auto sm:min-w-[300px]"
              >
                <div className="flex items-center justify-between gap-4 pb-2.5 mb-2.5 border-b border-(--color-border)">
                  <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-accent) font-semibold">
                    // 3D SURVEY RIG
                  </span>
                  <span className="font-mono text-[10px] text-(--color-ink-muted) tabular-nums">
                    DRAG TO ORBIT · {telemetry.fps} FPS
                  </span>
                </div>

                {/* Camera Preset Switcher */}
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {CAMERA_MODES.map(({ id, label, icon: Icon }) => {
                    const active = camPreset === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCamPreset(id)}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 font-mono text-[10px] tracking-[0.12em] uppercase border transition-colors cursor-pointer ${
                          active
                            ? 'bg-(--color-accent) text-(--color-on-accent) border-(--color-accent) font-bold'
                            : 'bg-(--color-bg)/70 text-(--color-ink-secondary) border-(--color-border) hover:border-(--color-ink-muted)'
                        }`}
                      >
                        <Icon size={11} />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Spatial Telemetry */}
                <div className="grid grid-cols-3 gap-2 font-mono text-[10px] tabular-nums">
                  <div className="bg-(--color-bg)/70 px-2 py-1 border border-(--color-border)/70">
                    <span className="block text-[8px] text-(--color-ink-muted)">AZIMUTH</span>
                    <span className="text-(--color-ink)">{telemetry.azimuth}°</span>
                  </div>
                  <div className="bg-(--color-bg)/70 px-2 py-1 border border-(--color-border)/70">
                    <span className="block text-[8px] text-(--color-ink-muted)">ELEVATION</span>
                    <span className="text-(--color-ink)">{telemetry.elevation}°</span>
                  </div>
                  <div className="bg-(--color-bg)/70 px-2 py-1 border border-(--color-border)/70">
                    <span className="block text-[8px] text-(--color-ink-muted)">PING X/Z</span>
                    <span className="text-(--color-data)">
                      {telemetry.gridX},{telemetry.gridZ}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Scroll Hint */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 pointer-events-none">
        <span className="font-mono text-[9px] tracking-[0.26em] text-(--color-ink-muted) uppercase">
          SCROLL TO DESCEND
        </span>
        <div className="w-px h-6 bg-gradient-to-b from-(--color-accent) to-transparent" />
      </div>
    </section>
  );
}
