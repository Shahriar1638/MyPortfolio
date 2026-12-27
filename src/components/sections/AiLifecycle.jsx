import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Cpu, ShieldCheck, ArrowUpRight, Eye, Focus, ArrowDown, Workflow } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { AiFactoryCanvas } from '../three/AiFactoryCanvas';
import { aiLifecycleStages } from '../../data/aiLifecycle';
import { projects } from '../../data/projects';
import { smoothScrollToY } from '../../lib/useSmoothScroll';

gsap.registerPlugin(ScrollTrigger);

// Scroll target fractions matching AiFactoryCanvas (0.12 -> 0.88 across 5 stations)
function getStationScrollFraction(idx) {
  const startP = 0.12;
  const span = (0.88 - startP) / aiLifecycleStages.length;
  return startP + idx * span + span * 0.34;
}

export function AiLifecycle({ theme, liteMode, onInspectProject }) {
  const sectionRef = useRef(null);
  const progressRef = useRef(0);
  const scrollDirRef = useRef(1);
  const progressBarRef = useRef(null);
  const [phaseState, setPhaseState] = useState({ phase: 'overview', activeIndex: 0 });
  const [manualOverview, setManualOverview] = useState(false);

  // GSAP ScrollTrigger scrubbed progression (0 React re-renders per scroll frame!)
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
        scrub: 0.9,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          if (self.direction) scrollDirRef.current = self.direction;
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${(self.progress * 100).toFixed(2)}%`;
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

  const handleSelectStage = useCallback(
    (idx) => {
      setManualOverview(false);
      if (liteMode) {
        setPhaseState({ phase: 'station', activeIndex: idx });
      } else {
        scrollToFraction(getStationScrollFraction(idx));
      }
    },
    [liteMode, scrollToFraction]
  );

  const stage = aiLifecycleStages[phaseState.activeIndex] || aiLifecycleStages[0];
  const evidenceProjects = stage.evidenceProjectIds
    .map((pid) => projects.find((p) => p.id === pid))
    .filter(Boolean);

  // Compact Non-Pinned Fallback for Lite / Reduced-Motion Mode
  if (liteMode) {
    return (
      <section
        id="ai-lifecycle"
        className="py-24 relative bg-(--color-bg-alt) border-y border-(--color-border)"
      >
        <div className="max-w-screen-xl mx-auto px-6 md:px-12">
          <SectionHeader
            id="SYS-02"
            title="AI-NATIVE ENGINEERING LIFECYCLE"
            subtitle="How I orchestrate AI across the entire software lifecycle—from architecture & UI systems to deterministic code, deployment, and self-healing maintenance."
            rightMeta="AIC PIPELINE // LITE MODE"
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 border border-(--color-border) divide-y sm:divide-y-0 sm:divide-x divide-(--color-border) bg-(--color-surface) mb-6">
            {aiLifecycleStages.map((s, idx) => {
              const active = idx === phaseState.activeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`px-4 py-3 text-left transition-colors cursor-pointer ${
                    active ? 'bg-(--color-bg)' : 'hover:bg-(--color-surface-2)/60'
                  }`}
                  style={{ borderTop: active ? `3px solid ${s.color}` : '3px solid transparent' }}
                >
                  <span className="font-mono text-[10px] font-bold block" style={{ color: s.color }}>
                    ST-{s.index}
                  </span>
                  <span className="font-display font-bold text-sm uppercase text-(--color-ink)">
                    {s.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border border-(--color-border) bg-(--color-surface) p-6">
            <h3 className="font-display font-extrabold text-3xl uppercase text-(--color-ink)">
              {stage.title}
            </h3>
            <p className="font-body text-sm text-(--color-ink-secondary) mt-2 mb-5">{stage.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-(--color-border) bg-(--color-bg) p-4">
                <span className="font-mono text-[11px] font-bold text-(--color-data) uppercase block mb-2">
                  AI ACCELERATION LAYER
                </span>
                <ul className="space-y-2 text-[13px] text-(--color-ink-secondary)">
                  {stage.aiRole.map((r) => (
                    <li key={r}>▸ {r}</li>
                  ))}
                </ul>
              </div>
              <div className="border border-(--color-border) bg-(--color-bg) p-4">
                <span className="font-mono text-[11px] font-bold text-(--color-accent) uppercase block mb-2">
                  HUMAN ENGINEERING GUARDRAILS
                </span>
                <ul className="space-y-2 text-[13px] text-(--color-ink-secondary)">
                  {stage.humanGuardrails.map((g) => (
                    <li key={g}>■ {g}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const isLaunch = phaseState.phase === 'launch' && !manualOverview;

  return (
    <section
      id="ai-lifecycle"
      ref={sectionRef}
      className="relative w-full h-[420vh] md:h-[460vh] bg-(--color-bg-alt)"
      aria-label="AI-Native Engineering Lifecycle 3D Pinned Journey"
    >
      {/* Sticky Full-Viewport 3D AIC Factory Observatory */}
      <div
        className="sticky top-14 h-[calc(100dvh-3.5rem)] w-full overflow-hidden flex flex-col border-b border-(--color-border)"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse at 50% 38%, #151B28 0%, #0B0C0E 78%)'
              : 'radial-gradient(ellipse at 50% 38%, #E6EBF2 0%, #F5F6F7 78%)',
        }}
      >
        <div className="absolute top-0 left-0 w-full h-[3px] hazard-strip opacity-75 z-30" />

        {/* ─── TOP HUD HEADER BAR ───────────────────────────────────── */}
        <div className="relative z-20 px-5 md:px-10 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3 pointer-events-none shrink-0">
          <div className="pointer-events-auto">
            <div className="flex items-center gap-2 mb-0.5">
              <Workflow size={13} className="text-(--color-accent)" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-(--color-accent) font-semibold">
                SYS-02 // AI-NATIVE ENGINEERING LIFECYCLE
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-[0.02em] text-(--color-ink) leading-none">
              {manualOverview || phaseState.phase === 'overview'
                ? '// AIC 5-STAGE BLUEPRINT PIPELINE'
                : isLaunch
                  ? '// PIPELINE COMPLETE — ASCENDING TO ORBIT'
                  : `// ${stage.title}`}
            </h2>
          </div>

          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md font-mono text-[10px] tracking-[0.16em] uppercase text-(--color-ink-secondary) tabular-nums">
              {stage.metric.label}:&nbsp;
              <strong style={{ color: stage.color }}>{stage.metric.value}</strong>
            </span>

            <button
              type="button"
              onClick={() => setManualOverview((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] tracking-[0.14em] uppercase backdrop-blur-md transition-colors cursor-pointer ${
                manualOverview
                  ? 'border-(--color-accent) bg-(--color-accent) text-(--color-on-accent) font-bold'
                  : 'border-(--color-border) bg-(--color-surface-glass) text-(--color-ink-secondary) hover:border-(--color-accent)'
              }`}
            >
              {manualOverview ? <Focus size={11} /> : <Eye size={11} />}
              <span className="hidden md:inline">{manualOverview ? 'FOLLOW SCROLL' : 'FULL FACTORY'}</span>
            </button>

            <a
              href="#skills"
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-(--color-border) bg-(--color-surface-glass) hover:border-(--color-accent) font-mono text-[10px] tracking-[0.14em] uppercase text-(--color-ink-secondary) hover:text-(--color-ink) backdrop-blur-md transition-colors"
            >
              SKIP <ArrowDown size={11} />
            </a>
          </div>
        </div>

        {/* ─── UPPER FLEX 3D HOLOGRAPHIC FACTORY VIEWPORT ───────────── */}
        <div className="relative flex-1 min-h-[210px] w-full">
          <AiFactoryCanvas
            progressRef={progressRef}
            activeIndex={phaseState.activeIndex}
            overviewMode={manualOverview}
            theme={theme}
            liteMode={liteMode}
            onSelectStage={handleSelectStage}
            onPhaseChange={setPhaseState}
          />
        </div>

        {/* ─── DOCKED COMPACT BLUEPRINT CONTROL CONSOLE ─────────────── */}
        <div className="relative z-20 px-4 md:px-10 pb-3 shrink-0">
          <div className="max-w-screen-xl mx-auto border border-(--color-border-mid) bg-(--color-surface-glass) backdrop-blur-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: scrollDirRef.current >= 0 ? 10 : -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: scrollDirRef.current >= 0 ? -8 : 8 }}
                transition={{ duration: 0.22 }}
                className="p-4 sm:px-6 sm:py-4"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Left: Stage Summary + Proof Pills */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase"
                          style={{ color: stage.color }}
                        >
                          {stage.code}
                        </span>
                      </div>
                      <p className="font-body text-[12.5px] sm:text-[13px] text-(--color-ink-secondary) leading-relaxed line-clamp-3">
                        {stage.summary}
                      </p>
                    </div>

                    {evidenceProjects.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-(--color-ink-muted)">
                          PROOF:
                        </span>
                        {evidenceProjects.map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => onInspectProject?.(proj)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 border border-(--color-border-mid) bg-(--color-bg)/85 hover:border-(--color-accent) hover:text-(--color-accent) font-mono text-[9.5px] tracking-[0.1em] uppercase text-(--color-ink) transition-colors cursor-pointer"
                          >
                            <span>{proj.title.split('—')[0].trim()}</span>
                            <ArrowUpRight size={10} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Center: AI Acceleration */}
                  <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-(--color-border) pt-3 lg:pt-0 lg:pl-4">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Cpu size={13} className="text-(--color-data)" />
                      <span className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-(--color-data)">
                        AI ACCELERATION
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {stage.aiRole.slice(0, 2).map((item) => (
                        <li
                          key={item}
                          className="font-body text-[12px] text-(--color-ink-secondary) leading-snug flex items-start gap-2"
                        >
                          <span className="font-mono text-(--color-data) text-[10px] mt-0.5">▸</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right: Human Engineering Guardrails */}
                  <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-(--color-border) pt-3 lg:pt-0 lg:pl-4 hidden sm:block">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <ShieldCheck size={13} className="text-(--color-accent)" />
                      <span className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-(--color-accent)">
                        HUMAN GUARDRAILS
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {stage.humanGuardrails.slice(0, 2).map((item) => (
                        <li
                          key={item}
                          className="font-body text-[12px] text-(--color-ink-secondary) leading-snug flex items-start gap-2"
                        >
                          <span className="font-mono text-(--color-accent) text-[10px] mt-0.5">■</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* 5-Stage Scrub Progress + Clickable Waypoint Rail */}
            <div className="h-[2px] w-full bg-(--color-border)/50">
              <div
                ref={progressBarRef}
                className="h-full bg-(--color-accent)"
                style={{ width: '0%' }}
              />
            </div>

            <div className="grid grid-cols-5 divide-x divide-(--color-border) bg-(--color-bg)/85">
              {aiLifecycleStages.map((s, idx) => {
                const active = idx === phaseState.activeIndex && !manualOverview;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectStage(idx)}
                    className={`px-2.5 sm:px-4 py-2 text-left transition-colors cursor-pointer relative ${
                      active ? 'bg-(--color-surface)' : 'hover:bg-(--color-surface)/50'
                    }`}
                  >
                    {active && (
                      <div
                        className="absolute top-0 left-0 right-0 h-[2px]"
                        style={{ backgroundColor: s.color }}
                      />
                    )}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-mono text-[9.5px] font-bold tabular-nums"
                        style={{ color: active ? s.color : 'var(--color-ink-muted)' }}
                      >
                        ST-{s.index}
                      </span>
                      <span
                        className="w-1.5 h-1.5 rounded-full hidden sm:inline-block"
                        style={{ backgroundColor: active ? s.color : 'var(--color-border-mid)' }}
                      />
                    </div>
                    <div
                      className={`font-display font-bold text-[12px] sm:text-[14px] uppercase tracking-[0.03em] truncate ${
                        active ? 'text-(--color-ink)' : 'text-(--color-ink-secondary)'
                      }`}
                    >
                      {s.shortTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
