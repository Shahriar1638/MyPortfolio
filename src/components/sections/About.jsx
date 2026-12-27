import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Server, Bot, FlaskConical } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { educationHistory, topCourses } from '../../data/skills';

const PILLARS = [
  {
    icon: Server,
    code: 'CORE-A',
    title: 'Backend & Data Integrity',
    desc: 'Race-safe Postgres RPCs, multi-tenant RBAC, BullMQ queues, server-authoritative payments, and sub-15ms serverless tuning.',
    accent: 'var(--color-accent)',
  },
  {
    icon: Bot,
    code: 'CORE-B',
    title: 'Guardrailed AI Systems',
    desc: 'Production ReAct agents, multi-provider LLM fallback chains, deterministic zero-token gates, and full AI-assisted SDLC execution.',
    accent: 'var(--color-delta)',
  },
  {
    icon: FlaskConical,
    code: 'CORE-C',
    title: 'Deep Learning & Research',
    desc: 'Gated multi-omics neural fusion for TCGA sarcoma prognosis and multi-modal VAEs for cross-language representation learning.',
    accent: 'var(--color-data)',
  },
];

export function About() {
  const [showCourses, setShowCourses] = useState(false);

  return (
    <section id="about" className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto">
      <SectionHeader
        id="SYS-01"
        title="OPERATOR PROFILE"
        subtitle="Full-stack and backend engineer combining deterministic systems rigor with modern AI-native workflows."
        rightMeta="CLEARANCE // FULL-STACK"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Bio & Core Pillars */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="border border-(--color-border) bg-(--color-surface) p-6 sm:p-7 relative">
            <div className="absolute top-0 left-0 w-1 h-full bg-(--color-accent)" />
            <p className="font-body text-[15px] leading-[1.8] text-(--color-ink-secondary)">
              I&apos;m a Computer Science graduate focused on engineering{' '}
              <strong className="text-(--color-ink) font-medium">
                reliable, production-grade web and backend systems
              </strong>
              . My strongest terrain sits across{' '}
              <strong className="text-(--color-ink) font-medium">
                Node.js, TypeScript, React/Next.js, Python, PostgreSQL, and MongoDB
              </strong>
              —specifically API architecture, RBAC authorization, transactional data integrity, and
              cloud deployment.
            </p>
            <p className="font-body text-[15px] leading-[1.8] text-(--color-ink-secondary) mt-4">
              Alongside commercial full-stack engineering, I conduct{' '}
              <strong className="text-(--color-ink) font-medium">
                Machine Learning &amp; Deep Learning research
              </strong>{' '}
              in PyTorch and design{' '}
              <strong className="text-(--color-ink) font-medium">
                autonomous, guardrailed AI workflows
              </strong>
              —bridging rapid AI-assisted engineering velocity with strict deterministic verification.
            </p>
          </div>

          {/* 3 Core Engineering Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PILLARS.map(({ icon: Icon, code, title, desc, accent }) => (
              <div
                key={code}
                className="border border-(--color-border) bg-(--color-surface) p-4 flex flex-col gap-2.5 hover:border-(--color-border-mid) transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-(--color-ink-muted)">
                    {code}
                  </span>
                  <Icon size={16} style={{ color: accent }} />
                </div>
                <h3 className="font-display font-bold text-lg uppercase tracking-[0.03em] text-(--color-ink) leading-tight">
                  {title}
                </h3>
                <p className="font-body text-[12.5px] leading-relaxed text-(--color-ink-secondary)">
                  {desc}
                </p>
              </div>
            ))}
          </div>

          {/* Expandable Distinction Coursework */}
          <div className="border border-(--color-border) bg-(--color-surface)">
            <button
              type="button"
              onClick={() => setShowCourses((v) => !v)}
              aria-expanded={showCourses}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-(--color-surface-2)/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 bg-(--color-accent)" />
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-(--color-ink) font-semibold">
                  // CORE CS DISTINCTION COURSEWORK
                </span>
                <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 bg-(--color-bg) border border-(--color-border) text-(--color-delta)">
                  6× 4.0 GPA
                </span>
              </div>
              <ChevronDown
                size={16}
                className={`text-(--color-ink-muted) transition-transform duration-200 ${
                  showCourses ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showCourses && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden border-t border-(--color-border)"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-(--color-border)">
                    {topCourses.map((c) => (
                      <div
                        key={c.code}
                        className="bg-(--color-bg) px-4 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-[10px] text-(--color-ink-muted) tabular-nums">
                            {c.code}
                          </span>
                          <span className="font-body text-[13px] text-(--color-ink) truncate">
                            {c.title}
                          </span>
                        </div>
                        <span
                          className="font-mono text-[11px] font-bold tabular-nums shrink-0"
                          style={{
                            color: c.gpa === '4.0' ? 'var(--color-accent)' : 'var(--color-data)',
                          }}
                        >
                          {c.gpa}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Education Dossier */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="font-mono text-[10px] tracking-[0.22em] text-(--color-ink-muted) uppercase">
              // ACADEMIC CREDENTIALS
            </span>
            <div className="h-px flex-1 bg-(--color-border)" />
          </div>

          {educationHistory.map((edu, i) => (
            <div
              key={edu.degree}
              className="border border-(--color-border) bg-(--color-surface) p-5 relative transition-colors hover:border-(--color-border-mid)"
              style={{
                borderLeft: `3px solid ${edu.primary ? 'var(--color-accent)' : 'var(--color-border-mid)'}`,
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10px] tracking-[0.18em] text-(--color-ink-muted) tabular-nums">
                  EDU-0{i + 1} · {edu.period}
                </span>
                <span
                  className="font-mono text-[9px] tracking-[0.16em] uppercase px-2 py-0.5 border"
                  style={{
                    borderColor: edu.primary ? 'var(--color-accent)' : 'var(--color-border)',
                    color: edu.primary ? 'var(--color-accent)' : 'var(--color-ink-muted)',
                  }}
                >
                  {edu.status}
                </span>
              </div>

              <h3 className="font-display font-bold text-xl uppercase tracking-[0.03em] text-(--color-ink)">
                {edu.degree}
              </h3>
              <p className="font-body text-[13px] text-(--color-ink-secondary) mt-0.5">
                {edu.institution}
              </p>
              <p className="font-mono text-[11px] text-(--color-ink) mt-3 pt-2.5 border-t border-(--color-border) tabular-nums">
                {edu.metric}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
