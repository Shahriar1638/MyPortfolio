import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Server, Bot, FlaskConical, GraduationCap } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { educationHistory, topCourses } from '../../data/skills';

gsap.registerPlugin(ScrollTrigger);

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

function bindBidirectionalReveal(targets, triggerEl, opts = {}) {
  const { stagger = 0.08, dist = 26, duration = 0.58 } = opts;
  const els = gsap.utils.toArray(targets, triggerEl);
  if (!els.length) return;

  const isVisibleNow = () => {
    const r = triggerEl.getBoundingClientRect();
    return r.top < window.innerHeight * 0.95 && r.bottom > 0;
  };

  if (!isVisibleNow()) {
    gsap.set(els, { opacity: 0, y: dist });
  }

  ScrollTrigger.create({
    trigger: triggerEl,
    start: 'top 92%',
    end: 'bottom 4%',
    onEnter: () => {
      gsap.fromTo(
        els,
        { opacity: 0, y: dist },
        { opacity: 1, y: 0, duration, stagger, ease: 'power3.out', overwrite: 'auto' }
      );
    },
    onEnterBack: () => {
      gsap.fromTo(
        els,
        { opacity: 0, y: -dist * 0.85 },
        {
          opacity: 1,
          y: 0,
          duration: duration * 0.92,
          stagger: { each: stagger, from: 'end' },
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    },
    onLeave: () => {
      gsap.set(els, { opacity: 0, y: -dist * 0.85 });
    },
    onLeaveBack: () => {
      gsap.set(els, { opacity: 0, y: dist });
    },
  });
}

export function About() {
  const sectionRef = useRef(null);
  const bioRef = useRef(null);
  const pillarsRef = useRef(null);
  const eduListRef = useRef(null);
  const [showCourses, setShowCourses] = useState(false);

  // Bidirectional forward + backward GSAP choreography & scrubbed academic timeline spine
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (bioRef.current) {
        bindBidirectionalReveal([bioRef.current], bioRef.current, { dist: 24, duration: 0.62 });
      }
      if (pillarsRef.current) {
        bindBidirectionalReveal('.about-pillar', pillarsRef.current, {
          stagger: 0.09,
          dist: 26,
          duration: 0.56,
        });
      }

      // Academic Timeline Spine (continuously scrubbed forward AND backward!)
      if (eduListRef.current) {
        gsap.fromTo(
          '.edu-spine-fill',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: eduListRef.current,
              start: 'top 84%',
              end: 'bottom 58%',
              scrub: 0.55,
            },
          }
        );

        // Each Academic Credential card has directional shutter + node pulse
        const eduCards = gsap.utils.toArray('.about-edu', eduListRef.current);
        eduCards.forEach((card) => {
          const node = card.querySelector('.edu-node');
          const accentBar = card.querySelector('.edu-accent-bar');

          const playIn = (fromY) => {
            gsap.fromTo(
              card,
              { opacity: 0, y: fromY, clipPath: 'inset(0 18% 0 0)' },
              {
                opacity: 1,
                y: 0,
                clipPath: 'inset(0 0% 0 0)',
                duration: 0.62,
                ease: 'power3.out',
                overwrite: 'auto',
              }
            );
            if (node) {
              gsap.fromTo(
                node,
                { scale: 0.4, opacity: 0 },
                { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', overwrite: 'auto' }
              );
            }
            if (accentBar) {
              gsap.fromTo(
                accentBar,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.55, delay: 0.12, ease: 'power2.out', overwrite: 'auto' }
              );
            }
          };

          const rect = card.getBoundingClientRect();
          if (!(rect.top < window.innerHeight * 0.95 && rect.bottom > 0)) {
            gsap.set(card, { opacity: 0, y: 26 });
          }

          ScrollTrigger.create({
            trigger: card,
            start: 'top 90%',
            end: 'bottom 4%',
            onEnter: () => playIn(26),
            onEnterBack: () => playIn(-22),
            onLeave: () => gsap.set(card, { opacity: 0, y: -22 }),
            onLeaveBack: () => gsap.set(card, { opacity: 0, y: 26 }),
          });
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  // Recalculate downstream ScrollTrigger positions whenever coursework drawer expands/collapses
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 320);
    return () => clearTimeout(id);
  }, [showCourses]);

  return (
    <section id="about" ref={sectionRef} className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto">
      <SectionHeader
        id="SYS-01"
        title="OPERATOR PROFILE"
        subtitle="Full-stack and backend engineer combining deterministic systems rigor with modern AI-native workflows."
        rightMeta="CLEARANCE // FULL-STACK"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Bio & Core Pillars */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div
            ref={bioRef}
            className="border border-(--color-border) bg-(--color-surface) p-6 sm:p-7 relative"
          >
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
          <div ref={pillarsRef} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PILLARS.map(({ icon: Icon, code, title, desc, accent }) => (
              <div
                key={code}
                className="about-pillar border border-(--color-border) bg-(--color-surface) p-4 flex flex-col gap-2.5 hover:border-(--color-accent)/60 transition-colors"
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

          {/* Expandable Distinction Coursework with Animated GPA Meters */}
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
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden border-t border-(--color-border)"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-(--color-border)">
                    {topCourses.map((c, idx) => {
                      const pct = c.gpa === '4.0' ? 100 : 92.5;
                      const barColor =
                        c.gpa === '4.0' ? 'var(--color-accent)' : 'var(--color-data)';
                      return (
                        <motion.div
                          key={c.code}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.26, delay: idx * 0.035 }}
                          className="bg-(--color-bg) px-4 py-3 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-3">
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
                              style={{ color: barColor }}
                            >
                              {c.gpa}
                            </span>
                          </div>
                          <div className="h-[2px] w-full bg-(--color-border) overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: pct / 100 }}
                              transition={{
                                duration: 0.55,
                                delay: idx * 0.04 + 0.1,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="h-full origin-left"
                              style={{ backgroundColor: barColor }}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Scrubbed Vertical Academic Credentials Timeline */}
        <div ref={eduListRef} className="lg:col-span-5 flex flex-col gap-4 relative">
          <div className="flex items-center gap-2.5 mb-1">
            <GraduationCap size={14} className="text-(--color-accent)" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-(--color-ink-muted) uppercase">
              // ACADEMIC RECORD TIMELINE
            </span>
            <div className="h-px flex-1 bg-(--color-border)" />
          </div>

          <div className="relative pl-6 flex flex-col gap-4">
            {/* Continuous Bidirectional Scrubbed Timeline Spine */}
            <div
              className="absolute left-[7px] top-3 bottom-3 w-[2px] bg-(--color-border)"
              aria-hidden="true"
            >
              <div className="edu-spine-fill origin-top w-full h-full bg-(--color-accent)" />
            </div>

            {educationHistory.map((edu, i) => (
              <div
                key={edu.degree}
                className="about-edu border border-(--color-border) bg-(--color-surface) p-5 relative transition-colors hover:border-(--color-accent)/70 group"
              >
                {/* Timeline Milestone Diamond Node */}
                <span
                  className="edu-node absolute -left-[23px] top-6 w-3 h-3 rotate-45 border-2 transition-transform duration-200 group-hover:scale-125"
                  style={{
                    borderColor: edu.primary ? 'var(--color-accent)' : 'var(--color-data)',
                    backgroundColor: edu.primary ? 'var(--color-accent)' : 'var(--color-bg)',
                  }}
                  aria-hidden="true"
                />

                {/* Top Animated Signal Accent Strip */}
                <div
                  className="edu-accent-bar origin-left absolute top-0 left-0 right-0 h-[2px]"
                  style={{
                    backgroundColor: edu.primary ? 'var(--color-accent)' : 'var(--color-border-mid)',
                  }}
                />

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

                <h3 className="font-display font-bold text-xl uppercase tracking-[0.03em] text-(--color-ink) group-hover:text-(--color-accent) transition-colors">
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
      </div>
    </section>
  );
}
