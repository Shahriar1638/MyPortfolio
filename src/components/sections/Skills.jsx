import { useState } from 'react';
import { SectionHeader } from '../ui/SectionHeader';
import { SkillChip } from '../ui/SkillChip';
import { SkillLatticeCanvas } from '../three/SkillLatticeCanvas';
import { skillDomains } from '../../data/skills';

export function Skills({ theme, liteMode }) {
  const [activeId, setActiveId] = useState('backend');
  const activeDomain = skillDomains.find((d) => d.id === activeId) || skillDomains[0];

  return (
    <section id="skills" className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto">
      <SectionHeader
        id="SYS-03"
        title="TECHNICAL TOPOLOGY"
        subtitle="Hover or click any engineering domain to illuminate its cross-stack dependencies in the 3D architecture lattice."
        rightMeta="8 DOMAINS // INTERACTIVE 3D"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sticky 3D Lattice Inspector */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 border border-(--color-border) bg-(--color-surface) tactical-frame">
          <div className="px-4 py-2.5 border-b border-(--color-border) flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeDomain.color }}
              />
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-(--color-ink) font-semibold">
                {activeDomain.code} // {activeDomain.label}
              </span>
            </div>
            <span className="font-mono text-[10px] text-(--color-ink-muted) tabular-nums">
              DRAG / CLICK
            </span>
          </div>

          <div className="h-[320px] sm:h-[360px] w-full bg-(--color-bg) relative">
            <SkillLatticeCanvas
              activeDomainId={activeId}
              theme={theme}
              liteMode={liteMode}
              onSelectDomain={setActiveId}
            />
          </div>

          {/* Connected Clusters Telemetry */}
          <div className="px-4 py-3 border-t border-(--color-border) bg-(--color-surface)">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-(--color-ink-muted)">
                LINKED ARCHITECTURE CLUSTERS
              </span>
              <span className="font-mono text-[10px] font-bold text-(--color-accent) tabular-nums">
                {activeDomain.connections.length} LINKS
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeDomain.connections.map((cid) => {
                const target = skillDomains.find((d) => d.id === cid);
                if (!target) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setActiveId(cid)}
                    className="font-mono text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 border border-(--color-border) bg-(--color-bg) hover:border-(--color-accent) text-(--color-ink-secondary) hover:text-(--color-ink) transition-colors cursor-pointer"
                  >
                    → {target.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 2-Column Domain Matrix */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {skillDomains.map((dom) => {
            const isActive = dom.id === activeId;
            const isLinked = activeDomain.connections.includes(dom.id);
            return (
              <div
                key={dom.id}
                onMouseEnter={() => setActiveId(dom.id)}
                onClick={() => setActiveId(dom.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(dom.id);
                  }
                }}
                className={`border p-5 transition-all duration-200 cursor-pointer relative ${
                  isActive
                    ? 'border-(--color-accent) bg-(--color-surface)'
                    : isLinked
                      ? 'border-(--color-border-mid) bg-(--color-surface)/90'
                      : 'border-(--color-border) bg-(--color-surface)/70 hover:border-(--color-border-mid)'
                }`}
                style={{
                  borderLeft: `3px solid ${isActive ? dom.color : isLinked ? 'var(--color-data)' : 'var(--color-border-mid)'}`,
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="font-mono text-[9px] tracking-[0.2em] text-(--color-ink-muted) block">
                      {dom.code}
                    </span>
                    <h3 className="font-display font-bold text-xl uppercase tracking-[0.04em] text-(--color-ink)">
                      {dom.label}
                    </h3>
                  </div>

                  {isActive && (
                    <span className="font-mono text-[9px] tracking-[0.16em] uppercase px-2 py-0.5 bg-(--color-accent) text-(--color-on-accent) font-bold">
                      LOCKED
                    </span>
                  )}
                  {!isActive && isLinked && (
                    <span className="font-mono text-[9px] tracking-[0.16em] uppercase px-2 py-0.5 border border-(--color-data) text-(--color-data)">
                      LINKED
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {dom.chips.map((chip) => (
                    <SkillChip key={chip} label={chip} size="sm" highlight={isActive} />
                  ))}
                </div>
              </div>
            );
          })}

          <div className="sm:col-span-2 flex justify-end pt-1">
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-ink-muted)">
              [*] ACTIVE CLOUD EXPANSION TRACK
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
