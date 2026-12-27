import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ShieldCheck, ArrowUpRight, Play, Pause, Eye, Focus } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { AiFactoryCanvas } from '../three/AiFactoryCanvas';
import { aiLifecycleStages } from '../../data/aiLifecycle';
import { projects } from '../../data/projects';

export function AiLifecycle({ theme, liteMode, onInspectProject }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(false);
  const [overviewMode, setOverviewMode] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % aiLifecycleStages.length);
    }, 5500);
    return () => clearInterval(id);
  }, [autoCycle]);

  const stage = aiLifecycleStages[activeIdx];
  const evidenceProjects = stage.evidenceProjectIds
    .map((pid) => projects.find((p) => p.id === pid))
    .filter(Boolean);

  const handleSelectStage = (idx) => {
    setActiveIdx(idx);
    setOverviewMode(false);
    setAutoCycle(false);
  };

  return (
    <section
      id="ai-lifecycle"
      className="py-24 relative bg-(--color-bg-alt) border-y border-(--color-border)"
    >
      <div className="absolute top-0 left-0 w-full h-[3px] hazard-strip opacity-75" />

      <div className="max-w-screen-xl mx-auto px-6 md:px-12">
        <SectionHeader
          id="SYS-02"
          title="AI-NATIVE ENGINEERING LIFECYCLE"
          subtitle="How I orchestrate AI across the entire software lifecycle—from architecture & UI systems to deterministic code, deployment, and self-healing maintenance."
          rightMeta="AIC PIPELINE // 5 STATIONS"
        />

        {/* Interactive 3D Factory Viewport */}
        <div className="tactical-frame border border-(--color-border) bg-(--color-bg) mb-6 overflow-hidden">
          {/* Viewport Top Control Bar */}
          <div className="px-4 py-2.5 border-b border-(--color-border) bg-(--color-surface) flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: stage.color }}
              />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-(--color-ink) font-semibold">
                {stage.code}
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-(--color-ink-muted)">
                · CLICK ANY 3D STATION TO INSPECT
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOverviewMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  overviewMode
                    ? 'border-(--color-accent) bg-(--color-accent) text-(--color-on-accent) font-bold'
                    : 'border-(--color-border) bg-(--color-bg) text-(--color-ink-secondary) hover:border-(--color-ink-muted)'
                }`}
              >
                {overviewMode ? <Focus size={11} /> : <Eye size={11} />}
                {overviewMode ? 'STATION FOCUS' : 'FULL FACTORY VIEW'}
              </button>

              <button
                type="button"
                onClick={() => setAutoCycle((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                  autoCycle
                    ? 'border-(--color-data) text-(--color-data) bg-(--color-bg)'
                    : 'border-(--color-border) bg-(--color-bg) text-(--color-ink-secondary) hover:border-(--color-ink-muted)'
                }`}
              >
                {autoCycle ? <Pause size={11} /> : <Play size={11} />}
                {autoCycle ? 'AUTO-CYCLE ON' : 'AUTO-CYCLE'}
              </button>
            </div>
          </div>

          {/* 3D WebGL Pipeline Canvas */}
          <div
            className="h-[320px] sm:h-[380px] lg:h-[430px] w-full relative"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse at 50% 48%, #151923 0%, #0B0C0E 78%)'
                  : 'radial-gradient(ellipse at 50% 48%, #E7EBF1 0%, #F5F6F7 78%)',
            }}
          >
            <AiFactoryCanvas
              activeIndex={activeIdx}
              overviewMode={overviewMode}
              theme={theme}
              liteMode={liteMode}
              onSelectStage={handleSelectStage}
            />

            {/* Floating Stage Metric Callout */}
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 pointer-events-none border border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md px-3 py-2">
              <span className="block font-mono text-[9px] tracking-[0.2em] text-(--color-ink-muted) uppercase">
                {stage.metric.label}
              </span>
              <span
                className="font-mono text-xs font-bold tracking-[0.12em] uppercase"
                style={{ color: stage.color }}
              >
                {stage.metric.value}
              </span>
            </div>

            {/* Station Counter */}
            <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 pointer-events-none font-mono text-[10px] tracking-[0.18em] text-(--color-ink-muted) bg-(--color-surface-glass) backdrop-blur-md border border-(--color-border) px-2.5 py-1 tabular-nums">
              NODE {stage.index} / 05
            </div>
          </div>

          {/* 5-Stage Tactical Selector Rail */}
          <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-(--color-border) divide-y sm:divide-y-0 sm:divide-x divide-(--color-border) bg-(--color-surface)">
            {aiLifecycleStages.map((s, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`relative px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-(--color-bg)' : 'hover:bg-(--color-surface-2)/60'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="ai-stage-rail"
                      className="absolute top-0 left-0 right-0 h-[3px]"
                      style={{ backgroundColor: s.color }}
                      transition={{ duration: 0.25 }}
                    />
                  )}
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className="font-mono text-[10px] font-bold tracking-[0.16em] tabular-nums"
                      style={{ color: active ? s.color : 'var(--color-ink-muted)' }}
                    >
                      ST-{s.index}
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: active ? s.color : 'var(--color-border-mid)',
                      }}
                    />
                  </div>
                  <div
                    className={`font-display font-bold text-[15px] uppercase tracking-[0.04em] leading-tight ${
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

        {/* Synchronized Blueprint Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="border border-(--color-border) bg-(--color-surface) p-6 sm:p-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-(--color-border)">
              <div>
                <span
                  className="font-mono text-[10px] tracking-[0.22em] uppercase font-semibold"
                  style={{ color: stage.color }}
                >
                  {stage.code}
                </span>
                <h3 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-[0.02em] text-(--color-ink) mt-1">
                  {stage.title}
                </h3>
                <p className="font-body text-[14px] text-(--color-ink-secondary) max-w-3xl mt-2 leading-relaxed">
                  {stage.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 lg:max-w-xs lg:justify-end">
                {stage.artifacts.map((art) => (
                  <span
                    key={art}
                    className="font-mono text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 border border-(--color-border) bg-(--color-bg) text-(--color-ink-secondary)"
                  >
                    {art}
                  </span>
                ))}
              </div>
            </div>

            {/* Dual-Column Comparison: AI Acceleration vs Human Deterministic Guardrails */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="border border-(--color-border) bg-(--color-bg) p-5 relative">
                <div
                  className="absolute top-0 left-0 w-full h-[2px]"
                  style={{ backgroundColor: 'var(--color-data)' }}
                />
                <div className="flex items-center gap-2 mb-3.5">
                  <Cpu size={15} className="text-(--color-data)" />
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-(--color-data)">
                    AI ACCELERATION LAYER
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {stage.aiRole.map((item) => (
                    <li
                      key={item}
                      className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed flex items-start gap-2.5"
                    >
                      <span className="font-mono text-(--color-data) mt-0.5 text-xs">▸</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-(--color-border) bg-(--color-bg) p-5 relative">
                <div
                  className="absolute top-0 left-0 w-full h-[2px]"
                  style={{ backgroundColor: 'var(--color-accent)' }}
                />
                <div className="flex items-center gap-2 mb-3.5">
                  <ShieldCheck size={15} className="text-(--color-accent)" />
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-(--color-accent)">
                    HUMAN ENGINEERING GUARDRAILS
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {stage.humanGuardrails.map((item) => (
                    <li
                      key={item}
                      className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed flex items-start gap-2.5"
                    >
                      <span className="font-mono text-(--color-accent) mt-0.5 text-xs">■</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Verified Production Proof Links */}
            {evidenceProjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-(--color-border)">
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-(--color-ink-muted)">
                  VERIFIED PROOF IN ARCHIVES:
                </span>
                {evidenceProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onInspectProject?.(proj)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-(--color-border-mid) bg-(--color-bg) hover:border-(--color-accent) hover:text-(--color-accent) font-mono text-[10px] tracking-[0.12em] uppercase text-(--color-ink) transition-colors cursor-pointer"
                  >
                    <span className="text-(--color-ink-muted)">{proj.code}</span>
                    <span>{proj.title.split('—')[0].trim()}</span>
                    <ArrowUpRight size={12} />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
