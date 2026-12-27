import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Orbit, Eye, ArrowDown, Compass } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { SkillChip } from '../ui/SkillChip';
import { SolarSystemCanvas } from '../three/SolarSystemCanvas';
import { skillDomains } from '../../data/skills';
import { smoothScrollToY } from '../../lib/useSmoothScroll';

gsap.registerPlugin(ScrollTrigger);

// Scroll anchor percentages matching SolarSystemCanvas timeline
// 0.06..0.86 => 8 planets (0.10 each; center of planet i is 0.06 + i * 0.10 + 0.03)
// 0.86..1.00 => Bird's-Eye System Overview (target 0.96)
function getPlanetScrollFraction(idx) {
  return 0.06 + idx * 0.1 + 0.032;
}

export function Skills({ theme, liteMode }) {
  const sectionRef = useRef(null);
  const progressRef = useRef(0);
  const scrollDirRef = useRef(1);
  const progressBarRef = useRef(null);
  const flightPctRef = useRef(null);
  const [phaseState, setPhaseState] = useState({ phase: 'intro', activeIndex: 0 });

  // GSAP ScrollTrigger scrubbed progression synced with Lenis (0 React re-renders per scroll frame!)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || liteMode) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 56px',
        end: 'bottom bottom',
        scrub: 1.0,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          if (self.direction) scrollDirRef.current = self.direction;
          const pct = Math.round(self.progress * 100);
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${(self.progress * 100).toFixed(2)}%`;
          }
          if (flightPctRef.current) {
            flightPctRef.current.textContent = `FLIGHT ${pct}%`;
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [liteMode]);

  const scrollToFraction = useCallback((fraction) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY - 56;
    const scrollable = Math.max(el.offsetHeight - (window.innerHeight - 56), 1);
    smoothScrollToY(sectionTop + scrollable * fraction);
  }, []);

  const handleJumpToPlanet = useCallback(
    (idx) => {
      scrollToFraction(getPlanetScrollFraction(idx));
    },
    [scrollToFraction]
  );

  const handleJumpOverview = useCallback(() => {
    scrollToFraction(0.965);
  }, [scrollToFraction]);

  const activeDom = skillDomains[phaseState.activeIndex] || skillDomains[0];

  // Accessible / Reduced-Motion Lite Fallback Grid
  if (liteMode) {
    return (
      <section id="skills" className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto">
        <SectionHeader
          id="SYS-03"
          title="TECHNICAL TOPOLOGY"
          subtitle="Eight interconnected engineering domains spanning full-stack systems, AI agents, deep learning, and cloud infrastructure."
          rightMeta="8 DOMAINS // LITE MODE"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {skillDomains.map((dom) => (
            <div
              key={dom.id}
              className="border border-(--color-border) bg-(--color-surface) p-5"
              style={{ borderLeft: `3px solid ${dom.color}` }}
            >
              <span className="font-mono text-[9px] tracking-[0.2em] text-(--color-ink-muted) block">
                {dom.code}
              </span>
              <h3 className="font-display font-bold text-xl uppercase tracking-[0.04em] text-(--color-ink) mb-3">
                {dom.label}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {dom.chips.map((chip) => (
                  <SkillChip key={chip} label={chip} size="sm" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const isOverview = phaseState.phase === 'overview';
  const isIntro = phaseState.phase === 'intro';

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full h-[640vh] md:h-[740vh]"
      aria-label="Technical Topology 3D Solar System Scroll Journey"
    >
      {/* Sticky Full-Viewport 3D Orbital Observatory */}
      <div
        className="sticky top-14 h-[calc(100dvh-3.5rem)] w-full overflow-hidden border-b border-(--color-border)"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse at 60% 48%, #131826 0%, #090B0F 65%, #06070A 100%)'
              : 'radial-gradient(ellipse at 60% 48%, #E6ECF4 0%, #F1F4F8 60%, #F5F6F7 100%)',
        }}
      >
        {/* Full-Bleed Three.js Solar System Orrery */}
        <SolarSystemCanvas
          progressRef={progressRef}
          theme={theme}
          liteMode={liteMode}
          onPhaseChange={setPhaseState}
          onJumpToPlanet={handleJumpToPlanet}
        />

        {/* Subtle Left Gradient Scrim during Planet Lock so Typography is Always Razor-Sharp */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            opacity: isOverview ? 0.15 : 0.85,
            background:
              theme === 'dark'
                ? 'linear-gradient(92deg, rgba(8,10,14,0.88) 0%, rgba(8,10,14,0.52) 38%, transparent 68%)'
                : 'linear-gradient(92deg, rgba(245,246,247,0.9) 0%, rgba(245,246,247,0.55) 38%, transparent 68%)',
          }}
          aria-hidden="true"
        />

        {/* ─── TOP HUD HEADER BAR ───────────────────────────────────── */}
        <div className="absolute top-0 left-0 right-0 z-20 px-5 md:px-10 pt-5 flex flex-wrap items-start justify-between gap-3 pointer-events-none">
          <div className="pointer-events-auto">
            <div className="flex items-center gap-2 mb-1">
              <Orbit size={13} className="text-(--color-accent)" />
              <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-(--color-accent) font-semibold">
                SYS-03 // ORBITAL SKILL TOPOLOGY
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl uppercase tracking-[0.02em] text-(--color-ink) leading-none">
              {isOverview
                ? '// FULL SOLAR SYSTEM OVERVIEW'
                : isIntro
                  ? '// ENTERING ENGINEERING SYSTEM'
                  : `// ${activeDom.label}`}
            </h2>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md font-mono text-[10px] tracking-[0.16em] uppercase text-(--color-ink-secondary) tabular-nums">
              {isOverview
                ? 'VIEW: BIRD’S-EYE MAP'
                : isIntro
                  ? 'SCROLL TO FLY THROUGH ORBITS'
                  : `ORBIT ${String(phaseState.activeIndex + 1).padStart(2, '0')} / 08`}
            </span>

            <button
              type="button"
              onClick={handleJumpOverview}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-md transition-colors cursor-pointer ${
                isOverview
                  ? 'border-(--color-accent) bg-(--color-accent) text-(--color-on-accent) font-bold'
                  : 'border-(--color-border) bg-(--color-surface-glass) text-(--color-ink-secondary) hover:border-(--color-accent) hover:text-(--color-ink)'
              }`}
            >
              <Eye size={12} />
              <span className="hidden md:inline">BIRD&apos;S-EYE</span>
            </button>

            <a
              href="#projects"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-(--color-border) bg-(--color-surface-glass) hover:border-(--color-accent) font-mono text-[10px] tracking-[0.14em] uppercase text-(--color-ink-secondary) hover:text-(--color-ink) backdrop-blur-md transition-colors"
            >
              SKIP <ArrowDown size={11} />
            </a>
          </div>
        </div>

        {/* ─── LEFT FLOATING PLANETARY TELEMETRY DOSSIER ────────────── */}
        <div className="absolute left-5 md:left-10 top-1/2 -translate-y-1/2 z-20 w-[calc(100%-2.5rem)] sm:w-[400px] lg:w-[440px] pointer-events-none">
          <AnimatePresence mode="wait">
            {isIntro && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="pointer-events-auto tactical-frame border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md p-6"
              >
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-(--color-accent) font-semibold">
                  // ORBITAL INSERTION ACTIVE
                </span>
                <h3 className="font-display font-extrabold text-3xl uppercase tracking-[0.03em] text-(--color-ink) mt-1.5">
                  8 SKILL PLANETS · 1 CORE
                </h3>
                <p className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed mt-2.5">
                  Keep scrolling to fly past each domain world and its orbiting technology moons—ending with a panoramic bird&apos;s-eye view of the entire stack before entering the project archives.
                </p>
                <div className="mt-4 pt-3 border-t border-(--color-border) flex items-center justify-between font-mono text-[10px] text-(--color-ink-muted) uppercase tracking-[0.16em]">
                  <span>SCROLL DOWN TO ENGAGE</span>
                  <span className="text-(--color-accent)">↓ FLYBY</span>
                </div>
              </motion.div>
            )}

            {!isIntro && !isOverview && (
              <motion.div
                key={activeDom.id}
                initial={{ opacity: 0, y: scrollDirRef.current >= 0 ? 18 : -18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: scrollDirRef.current >= 0 ? -14 : 14 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto tactical-frame border border-(--color-border-mid) bg-(--color-surface-glass) backdrop-blur-md p-5 sm:p-6"
                style={{ borderLeft: `4px solid ${activeDom.color}` }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase"
                    style={{ color: activeDom.color }}
                  >
                    {activeDom.designation}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 bg-(--color-bg)/80 border border-(--color-border) text-(--color-ink-muted) tabular-nums">
                    {activeDom.chips.length} MOONS
                  </span>
                </div>

                <h3 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-[0.02em] text-(--color-ink) leading-none">
                  {activeDom.label}
                </h3>

                <p className="font-body text-[13px] text-(--color-ink-secondary) leading-relaxed mt-2.5 mb-4">
                  {activeDom.tagline}
                </p>

                {/* Animated Icon + Stack Name Chips */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {activeDom.chips.map((chip) => (
                    <SkillChip key={chip} label={chip} size="sm" highlight />
                  ))}
                </div>

                {/* Linked Planetary Orbits */}
                <div className="pt-3 border-t border-(--color-border) flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[9px] tracking-[0.18em] uppercase text-(--color-ink-muted) mr-1">
                    LINKS:
                  </span>
                  {activeDom.connections.map((cid) => {
                    const targetIdx = skillDomains.findIndex((d) => d.id === cid);
                    const target = skillDomains[targetIdx];
                    if (!target) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => handleJumpToPlanet(targetIdx)}
                        className="font-mono text-[9.5px] uppercase tracking-[0.12em] px-2 py-0.5 border border-(--color-border) bg-(--color-bg)/80 hover:border-(--color-accent) text-(--color-ink-secondary) hover:text-(--color-ink) transition-colors cursor-pointer"
                      >
                        → {target.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── BIRD'S-EYE OVERVIEW BANNER (FINAL PHASE) ─────────────── */}
        <AnimatePresence>
          {isOverview && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
              className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2.5rem)] max-w-2xl border border-(--color-accent) bg-(--color-surface-glass) backdrop-blur-md px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Compass size={18} className="text-(--color-accent) shrink-0" />
                <div>
                  <span className="block font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-(--color-accent)">
                    FULL SOLAR TOPOLOGY LOCKED // 8 ORBITAL DOMAINS
                  </span>
                  <span className="font-body text-[12.5px] text-(--color-ink-secondary)">
                    Click any planet marker on the star map to revisit, or continue scrolling to Systems &amp; Research Archives.
                  </span>
                </div>
              </div>
              <a
                href="#projects"
                className="clip-chamfer-badge shrink-0 px-3.5 py-1.5 bg-(--color-accent) text-(--color-on-accent) font-mono text-[10px] font-bold tracking-[0.16em] uppercase"
              >
                ARCHIVES ↓
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── BOTTOM ORBITAL WAYPOINT RAIL + SCRUB PROGRESS ────────── */}
        <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md">
          {/* Live Scroll Progress Track */}
          <div className="h-[2px] w-full bg-(--color-border)/50">
            <div
              ref={progressBarRef}
              className="h-full bg-(--color-accent)"
              style={{ width: '0%' }}
            />
          </div>

          <div className="px-4 md:px-8 py-2.5 flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1.5 shrink-0">
              {skillDomains.map((dom, idx) => {
                const isCur = !isOverview && !isIntro && phaseState.activeIndex === idx;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => handleJumpToPlanet(idx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase border transition-colors cursor-pointer shrink-0 ${
                      isCur
                        ? 'bg-(--color-bg) text-(--color-ink) font-bold'
                        : 'border-(--color-border) bg-transparent text-(--color-ink-muted) hover:text-(--color-ink) hover:border-(--color-border-mid)'
                    }`}
                    style={{ borderColor: isCur ? dom.color : undefined }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: dom.color }}
                    />
                    <span className="tabular-nums">0{idx + 1}</span>
                    <span className="hidden xl:inline">{dom.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleJumpOverview}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase border transition-colors cursor-pointer shrink-0 ${
                  isOverview
                    ? 'border-(--color-accent) bg-(--color-accent) text-(--color-on-accent) font-bold'
                    : 'border-(--color-border) text-(--color-ink-muted) hover:text-(--color-ink)'
                }`}
              >
                <Eye size={11} />
                OVERVIEW
              </button>
            </div>

            <span
              ref={flightPctRef}
              className="hidden lg:inline font-mono text-[9.5px] tracking-[0.18em] uppercase text-(--color-ink-muted) tabular-nums shrink-0"
            >
              FLIGHT 0%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
