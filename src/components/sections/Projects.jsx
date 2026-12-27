import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Search, FileText, ArrowUpRight, RotateCcw } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { SectionHeader } from '../ui/SectionHeader';
import { StatusChip } from '../ui/StatusChip';
import { SkillChip } from '../ui/SkillChip';
import { PROJECT_TABS, projects } from '../../data/projects';

gsap.registerPlugin(ScrollTrigger);

function ProjectSchematic({ type, code }) {
  return (
    <div className="w-full h-full bg-(--color-bg) blueprint-grid relative flex items-center justify-center overflow-hidden p-6">
      <div className="absolute top-3 left-3 font-mono text-[9px] tracking-[0.2em] uppercase text-(--color-ink-muted)">
        CAD SCHEMATIC // {code}
      </div>
      <div className="absolute bottom-3 right-3 font-mono text-[9px] tracking-[0.18em] uppercase text-(--color-ink-muted)/70">
        16:9 VIEWPORT
      </div>

      {type === 'neural' && (
        <svg viewBox="0 0 320 180" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          {[36, 90, 144].map((y, i) => (
            <g key={y}>
              <circle cx="44" cy={y} r="8" fill="none" stroke="var(--color-data)" strokeWidth="1.6" />
              <line x1="52" y1={y} x2="140" y2={i === 1 ? 90 : y === 36 ? 62 : 118} stroke="var(--color-border-mid)" strokeWidth="1" />
              <line x1="52" y1={y} x2="140" y2="90" stroke="var(--color-data)" strokeWidth="1" opacity="0.55" />
            </g>
          ))}
          <polygon points="160,34 202,90 160,146 118,90" fill="none" stroke="var(--color-accent)" strokeWidth="2" />
          <circle cx="160" cy="90" r="16" fill="var(--color-accent)" opacity="0.16" />
          <text x="160" y="93" textAnchor="middle" fill="var(--color-accent)" fontSize="9" fontFamily="monospace" fontWeight="bold">
            GATE
          </text>
          {[56, 124].map((y) => (
            <g key={y}>
              <line x1="202" y1="90" x2="266" y2={y} stroke="var(--color-accent)" strokeWidth="1.3" />
              <rect x="266" y={y - 9} width="18" height="18" fill="none" stroke="var(--color-delta)" strokeWidth="1.6" />
            </g>
          ))}
        </svg>
      )}

      {type === 'latent' && (
        <svg viewBox="0 0 320 180" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <polygon points="36,30 116,60 116,120 36,150" fill="none" stroke="var(--color-data)" strokeWidth="1.5" />
          <circle cx="160" cy="90" r="26" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeDasharray="5 4" />
          <circle cx="151" cy="82" r="3.5" fill="var(--color-accent)" />
          <circle cx="169" cy="96" r="3.5" fill="var(--color-delta)" />
          <circle cx="156" cy="102" r="3" fill="var(--color-data)" />
          <polygon points="284,30 204,60 204,120 284,150" fill="none" stroke="var(--color-amber)" strokeWidth="1.5" />
          <line x1="116" y1="90" x2="134" y2="90" stroke="var(--color-ink-muted)" strokeWidth="1.4" />
          <line x1="186" y1="90" x2="204" y2="90" stroke="var(--color-ink-muted)" strokeWidth="1.4" />
        </svg>
      )}

      {type === 'opengl' && (
        <svg viewBox="0 0 320 180" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <polygon points="160,22 234,62 234,132 160,162 86,132 86,62" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" />
          <polyline points="86,62 160,96 234,62" fill="none" stroke="var(--color-data)" strokeWidth="1.4" />
          <line x1="160" y1="96" x2="160" y2="162" stroke="var(--color-data)" strokeWidth="1.4" />
          <line x1="160" y1="22" x2="160" y2="96" stroke="var(--color-border-mid)" strokeDasharray="4 3" />
        </svg>
      )}

      {type === 'clinical' && (
        <svg viewBox="0 0 320 180" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <rect x="36" y="30" width="248" height="120" fill="none" stroke="var(--color-data)" strokeWidth="1.5" />
          <polyline
            points="52,102 104,102 120,64 138,132 158,82 174,102 268,102"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2.2"
          />
          <line x1="36" y1="52" x2="284" y2="52" stroke="var(--color-border)" strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}

function MetricPill({ metric }) {
  const color =
    metric.tone === 'delta'
      ? 'var(--color-delta)'
      : metric.tone === 'amber'
        ? 'var(--color-amber)'
        : 'var(--color-data)';
  return (
    <div className="border border-(--color-border) bg-(--color-bg) px-2.5 py-1">
      <span className="block font-mono text-[8px] tracking-[0.18em] uppercase text-(--color-ink-muted)">
        {metric.label}
      </span>
      <span className="font-mono text-[11px] font-bold uppercase tabular-nums" style={{ color }}>
        {metric.value}
      </span>
    </div>
  );
}

function FlagshipCard({ project, onInspect }) {
  return (
    <article
      className="project-reveal-card tactical-frame border border-(--color-border-mid) bg-(--color-surface) overflow-hidden mb-8 relative group"
      style={{ borderLeft: '4px solid var(--color-accent)' }}
    >
      {/* Animated Mechanical Top Laser Beam */}
      <div className="card-laser origin-left absolute top-0 left-0 right-0 h-[2px] bg-(--color-accent) z-20 pointer-events-none" />

      {/* Clean Top Telemetry Header Bar */}
      <div className="px-5 py-2.5 border-b border-(--color-border) bg-(--color-bg) flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="clip-chamfer-badge bg-(--color-accent) text-(--color-on-accent) font-mono text-[10px] font-bold tracking-[0.18em] px-2.5 py-0.5 uppercase">
            FLAGSHIP // {project.code}
          </span>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-(--color-amber) font-semibold">
            {project.typeLabel} · {project.period}
          </span>
        </div>
        <StatusChip status={project.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* True 16:9 Showcase Frame */}
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-(--color-border) bg-(--color-bg) p-3 sm:p-4">
          <div className="w-full aspect-video relative overflow-hidden border border-(--color-border) bg-(--color-bg)">
            {project.image ? (
              <>
                <img
                  src={project.image}
                  alt={project.title}
                  className="card-media w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 img-scanline opacity-0 group-hover:opacity-40 transition-opacity duration-300 pointer-events-none" />
              </>
            ) : (
              <ProjectSchematic type={project.schematicType} code={project.code} />
            )}
          </div>
        </div>

        {/* Mission Brief */}
        <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between h-full">
          <div>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-[0.02em] text-(--color-ink) leading-tight">
              {project.title}
            </h3>

            <p className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed mt-3">
              {project.summary}
            </p>

            {project.metrics?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {project.metrics.map((m) => (
                  <MetricPill key={m.label} metric={m} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mt-4">
              {project.tech.slice(0, 7).map((t) => (
                <SkillChip key={t} label={t} size="sm" />
              ))}
              {project.tech.length > 7 && (
                <span className="font-mono text-[10px] px-2 py-1 text-(--color-ink-muted) border border-(--color-border)">
                  +{project.tech.length - 7}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-(--color-border)">
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="clip-chamfer-sm inline-flex items-center gap-2 px-4 py-2.5 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[11px] font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <FileText size={13} />
              INSPECT DOSSIER
              <ArrowUpRight size={13} />
            </button>

            <div className="flex items-center gap-3.5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-(--color-ink) hover:text-(--color-accent) transition-colors"
                >
                  LIVE <ExternalLink size={12} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-(--color-ink-secondary) hover:text-(--color-ink) transition-colors"
                >
                  <FaGithub size={13} /> CODE
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ project, onInspect }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5.0,
      ry: (px - 0.5) * 5.0,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div className="project-reveal-card h-full">
      <article
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          transform: tilt.active
            ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(0)`
            : 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0)',
          transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.35s ease-out',
        }}
        className="h-full border border-(--color-border) hover:border-(--color-accent) bg-(--color-surface) flex flex-col overflow-hidden group transition-colors duration-200 relative will-change-transform"
      >
        {/* Mechanical Top Scan Sweep Bar */}
        <div className="card-laser origin-left absolute top-0 left-0 right-0 h-[2px] bg-(--color-accent) z-20 pointer-events-none" />

        {/* Subtle Pointer Specular Glint */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,225,53,0.09), transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* Top Endfield Bezel Strip */}
        <div className="px-4 py-2 border-b border-(--color-border) bg-(--color-bg) flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-(--color-accent) shrink-0">
              {project.code}
            </span>
            <span className="text-(--color-border-mid)">/</span>
            <span className="font-mono text-[9px] tracking-[0.14em] uppercase text-(--color-ink-muted) truncate">
              {project.typeLabel}
            </span>
          </div>
          <StatusChip status={project.status} />
        </div>

        {/* Exact 16:9 Media Frame */}
        <div className="w-full aspect-video relative overflow-hidden border-b border-(--color-border) bg-(--color-bg)">
          {project.image ? (
            <>
              <img
                src={project.image}
                alt={project.title}
                className="card-media w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.035]"
              />
              <div className="absolute inset-0 img-scanline opacity-0 group-hover:opacity-40 transition-opacity duration-300 pointer-events-none" />
            </>
          ) : (
            <ProjectSchematic type={project.schematicType} code={project.code} />
          )}
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            <h3 className="font-display font-bold text-2xl uppercase tracking-[0.02em] text-(--color-ink) leading-tight group-hover:text-(--color-accent) transition-colors">
              {project.title}
            </h3>

            <p className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed mt-2.5 line-clamp-3">
              {project.summary}
            </p>

            {project.metrics?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {project.metrics.map((m) => (
                  <MetricPill key={m.label} metric={m} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mt-4">
              {project.tech.slice(0, 6).map((t) => (
                <SkillChip key={t} label={t} size="sm" />
              ))}
              {project.tech.length > 6 && (
                <span className="font-mono text-[10px] px-2 py-1 text-(--color-ink-muted) border border-(--color-border)">
                  +{project.tech.length - 6}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-(--color-border)">
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-(--color-accent) hover:underline cursor-pointer"
            >
              <FileText size={12} />
              INSPECT DOSSIER
            </button>

            <div className="flex items-center gap-3.5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-(--color-ink) hover:text-(--color-accent) transition-colors"
                >
                  LIVE <ExternalLink size={11} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-(--color-ink-secondary) hover:text-(--color-ink) transition-colors"
                >
                  <FaGithub size={12} /> CODE
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

export function Projects({ onInspectProject }) {
  const listRef = useRef(null);
  const [activeTab, setActiveTab] = useState('production');
  const [tabDir, setTabDir] = useState(1);
  const [subFilter, setSubFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const tabProjects = useMemo(
    () => projects.filter((p) => p.track === activeTab),
    [activeTab]
  );

  const subCategories = useMemo(() => {
    const unique = Array.from(new Set(tabProjects.map((p) => p.subCategory)));
    return ['ALL', ...unique];
  }, [tabProjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tabProjects.filter((p) => {
      const matchCat = subFilter === 'ALL' || p.subCategory === subFilter;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tech.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [tabProjects, subFilter, query]);

  const flagship = filtered.find((p) => p.featured);
  const gridItems = filtered.filter((p) => !flagship || p.id !== flagship.id);

  const handleTabChange = (tabId) => {
    if (tabId === activeTab) return;
    setTabDir(tabId === 'academic' ? 1 : -1);
    setActiveTab(tabId);
    setSubFilter('ALL');
    setQuery('');
  };

  // Bidirectional Forward + Backward GSAP Choreography for all 16:9 Project Cards
  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timerId = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 240);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.project-reveal-card', container);

      cards.forEach((card, idx) => {
        const laser = card.querySelector('.card-laser');
        const media = card.querySelector('.card-media');

        const animateCardIn = (fromY, laserOrigin) => {
          gsap.fromTo(
            card,
            { opacity: 0, y: fromY, scale: 0.972 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.62,
              delay: (idx % 2) * 0.06,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );

          if (laser) {
            gsap.fromTo(
              laser,
              { scaleX: 0, opacity: 1, transformOrigin: laserOrigin },
              {
                scaleX: 1,
                opacity: 0.18,
                duration: 0.72,
                ease: 'power2.out',
                overwrite: 'auto',
              }
            );
          }

          if (media) {
            gsap.fromTo(
              media,
              { scale: 1.07 },
              { scale: 1, duration: 0.85, ease: 'power2.out', overwrite: 'auto' }
            );
          }
        };

        // Keep cards already inside the viewport immediately visible on tab/filter switch
        const rect = card.getBoundingClientRect();
        const currentlyVisible = rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
        if (currentlyVisible) {
          animateCardIn(18, 'left center');
        } else {
          gsap.set(card, { opacity: 0, y: rect.top < 0 ? -28 : 34, scale: 0.972 });
        }

        ScrollTrigger.create({
          trigger: card,
          start: 'top 92%',
          end: 'bottom 4%',
          onEnter: () => animateCardIn(34, 'left center'),
          onEnterBack: () => animateCardIn(-28, 'right center'),
          onLeave: () => gsap.set(card, { opacity: 0, y: -28, scale: 0.972 }),
          onLeaveBack: () => gsap.set(card, { opacity: 0, y: 34, scale: 0.972 }),
        });
      });
    }, container);

    return () => {
      clearTimeout(timerId);
      ctx.revert();
    };
  }, [activeTab, subFilter, query]);

  const activeTabMeta = PROJECT_TABS.find((t) => t.id === activeTab);

  return (
    <section
      id="projects"
      className="py-24 relative bg-(--color-bg-alt) border-y border-(--color-border)"
    >
      <div className="max-w-screen-xl mx-auto px-6 md:px-12">
        <SectionHeader
          id="SYS-04"
          title="SYSTEMS & RESEARCH ARCHIVES"
          subtitle="Separated cleanly between commercial/production-grade software systems and academic ML research & foundational engineering."
          rightMeta={`${projects.length} INDEXED SYSTEMS`}
        />

        {/* Primary 2-Tab Endfield Switcher */}
        <div
          role="tablist"
          aria-label="Project archive categories"
          className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6"
        >
          {PROJECT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count = projects.filter((p) => p.track === tab.id).length;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.id)}
                className={`relative p-5 text-left border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-(--color-accent) bg-(--color-surface)'
                    : 'border-(--color-border) bg-(--color-bg) hover:border-(--color-border-mid)'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="project-tab-bar"
                    className="absolute top-0 left-0 right-0 h-[3px] bg-(--color-accent)"
                    transition={{ duration: 0.25 }}
                  />
                )}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`font-mono text-[10px] tracking-[0.2em] uppercase font-semibold ${
                      isActive ? 'text-(--color-accent)' : 'text-(--color-ink-muted)'
                    }`}
                  >
                    {tab.code}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 tabular-nums ${
                      isActive
                        ? 'bg-(--color-accent) text-(--color-on-accent)'
                        : 'bg-(--color-surface) text-(--color-ink-muted) border border-(--color-border)'
                    }`}
                  >
                    {String(count).padStart(2, '0')} ITEMS
                  </span>
                </div>
                <div className="font-display font-extrabold text-2xl uppercase tracking-[0.03em] text-(--color-ink)">
                  {tab.label}
                </div>
                <p className="font-body text-[12.5px] text-(--color-ink-secondary) mt-1">
                  {tab.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Sub-Filter Capsules + Metadata Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-(--color-border)">
          <div className="flex flex-wrap items-center gap-2">
            {subCategories.map((cat) => {
              const active = subFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSubFilter(cat)}
                  className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                    active
                      ? 'bg-(--color-accent) text-(--color-on-accent) border-(--color-accent) font-bold'
                      : 'bg-(--color-bg) text-(--color-ink-secondary) border-(--color-border) hover:border-(--color-ink-muted)'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-(--color-ink-muted)"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeTabMeta?.shortLabel.toLowerCase()}...`}
              aria-label="Filter projects by title or technology"
              className="w-full pl-9 pr-3 py-2 bg-(--color-bg) border border-(--color-border) focus:border-(--color-accent) outline-none font-mono text-[11px] text-(--color-ink) placeholder:text-(--color-ink-muted)"
            />
          </div>
        </div>

        {/* Archive Listing */}
        <div ref={listRef}>
          {filtered.length === 0 ? (
            <div className="border border-(--color-border) bg-(--color-surface) p-12 text-center">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-(--color-ink-muted) mb-4">
                // NO MATCHING ARCHIVE ENTRIES FOR &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubFilter('ALL');
                  setQuery('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 border border-(--color-accent) text-(--color-accent) font-mono text-[11px] tracking-[0.15em] uppercase cursor-pointer"
              >
                <RotateCcw size={12} /> RESET FILTERS
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${subFilter}`}
                initial={{ opacity: 0, x: tabDir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: tabDir * -18 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {flagship && (
                  <FlagshipCard project={flagship} onInspect={onInspectProject} />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {gridItems.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onInspect={onInspectProject}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
}
