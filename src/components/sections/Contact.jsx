import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Copy, Check, ArrowUpRight, Download, Radio } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { CommBeaconCanvas } from '../three/CommBeaconCanvas';

gsap.registerPlugin(ScrollTrigger);

const CHANNELS = [
  {
    code: 'CH-01',
    label: 'EMAIL',
    value: 'shafim1638@gmail.com',
    href: 'mailto:shafim1638@gmail.com',
    copyable: true,
  },
  {
    code: 'CH-02',
    label: 'LINKEDIN',
    value: 'linkedin.com/in/md-shahriar-hossain-58b80a281',
    href: 'https://linkedin.com/in/md-shahriar-hossain-58b80a281',
    copyable: false,
  },
  {
    code: 'CH-03',
    label: 'GITHUB',
    value: 'github.com/Shahriar1638',
    href: 'https://github.com/Shahriar1638',
    copyable: false,
  },
  {
    code: 'CH-04',
    label: 'WHATSAPP / PHONE',
    value: '+880 1906 127394',
    copyValue: '+8801906127394',
    href: 'https://wa.me/8801906127394',
    copyable: true,
  },
  {
    code: 'CH-05',
    label: 'X (TWITTER)',
    value: 'x.com/Shahriar1638',
    href: 'https://x.com/Shahriar1638',
    copyable: false,
  },
];

export function Contact({ theme, liteMode }) {
  const sectionRef = useRef(null);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const matrix = el.querySelector('.comm-matrix');
      const rows = gsap.utils.toArray('.comm-row', el);
      const beacon = el.querySelector('.comm-beacon-card');

      if (matrix && rows.length) {
        const mRect = matrix.getBoundingClientRect();
        if (!(mRect.top < window.innerHeight * 0.95 && mRect.bottom > 0)) {
          gsap.set(rows, { opacity: 0, x: -20 });
        }

        ScrollTrigger.create({
          trigger: matrix,
          start: 'top 92%',
          end: 'bottom 4%',
          onEnter: () => {
            gsap.fromTo(
              rows,
              { opacity: 0, x: -20 },
              { opacity: 1, x: 0, duration: 0.5, stagger: 0.07, ease: 'power3.out', overwrite: 'auto' }
            );
          },
          onEnterBack: () => {
            gsap.fromTo(
              rows,
              { opacity: 0, x: 18 },
              {
                opacity: 1,
                x: 0,
                duration: 0.48,
                stagger: { each: 0.06, from: 'end' },
                ease: 'power3.out',
                overwrite: 'auto',
              }
            );
          },
          onLeave: () => gsap.set(rows, { opacity: 0, x: 18 }),
          onLeaveBack: () => gsap.set(rows, { opacity: 0, x: -20 }),
        });
      }

      if (beacon) {
        const bRect = beacon.getBoundingClientRect();
        if (!(bRect.top < window.innerHeight * 0.95 && bRect.bottom > 0)) {
          gsap.set(beacon, { opacity: 0, y: 26 });
        }

        ScrollTrigger.create({
          trigger: beacon,
          start: 'top 92%',
          end: 'bottom 4%',
          onEnter: () => {
            gsap.fromTo(
              beacon,
              { opacity: 0, y: 26 },
              { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', overwrite: 'auto' }
            );
          },
          onEnterBack: () => {
            gsap.fromTo(
              beacon,
              { opacity: 0, y: -22 },
              { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }
            );
          },
          onLeave: () => gsap.set(beacon, { opacity: 0, y: -22 }),
          onLeaveBack: () => gsap.set(beacon, { opacity: 0, y: 26 }),
        });
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const handleCopy = (code, val) => {
    navigator.clipboard?.writeText(val).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    });
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto"
    >
      <SectionHeader
        id="SYS-05"
        title="COMM RELAY"
        subtitle="Open for Software Engineering, Backend, Full-Stack, and AI Systems roles—remote or Dhaka-based."
        rightMeta="SIGNAL // ACTIVE"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Channel Matrix */}
        <div className="comm-matrix lg:col-span-7 border border-(--color-border) bg-(--color-surface) divide-y divide-(--color-border) flex flex-col justify-between">
          {CHANNELS.map((ch) => (
            <div
              key={ch.code}
              className="comm-row p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-(--color-surface-2)/40 transition-colors flex-1"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-mono text-[10px] tracking-[0.18em] text-(--color-ink-muted) shrink-0">
                  {ch.code}
                </span>
                <span className="font-display font-bold text-lg uppercase tracking-[0.06em] text-(--color-ink) w-36 shrink-0">
                  {ch.label}
                </span>
                <a
                  href={ch.href}
                  target={ch.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={ch.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  className="font-mono text-[12px] text-(--color-ink-secondary) hover:text-(--color-accent) truncate transition-colors"
                >
                  {ch.value}
                </a>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {ch.copyable && (
                  <button
                    type="button"
                    onClick={() => handleCopy(ch.code, ch.copyValue || ch.value)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-(--color-border) bg-(--color-bg) hover:border-(--color-accent) font-mono text-[10px] tracking-[0.12em] uppercase text-(--color-ink-secondary) hover:text-(--color-ink) transition-colors cursor-pointer"
                  >
                    {copiedCode === ch.code ? (
                      <>
                        <Check size={12} className="text-(--color-ok)" /> COPIED
                      </>
                    ) : (
                      <>
                        <Copy size={12} /> COPY
                      </>
                    )}
                  </button>
                )}

                <a
                  href={ch.href}
                  target={ch.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={ch.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  aria-label={`Open ${ch.label}`}
                  className="w-8 h-8 flex items-center justify-center border border-(--color-border) bg-(--color-bg) hover:border-(--color-accent) hover:text-(--color-accent) text-(--color-ink-secondary) transition-colors"
                >
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Right: 3D Orbital Comm Relay Beacon + Dispatch Card */}
        <div className="comm-beacon-card lg:col-span-5 tactical-frame border border-(--color-border) bg-(--color-surface) flex flex-col overflow-hidden">
          <div className="px-5 py-2.5 border-b border-(--color-border) bg-(--color-bg) flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-(--color-ok) font-semibold">
              <Radio size={13} className="animate-pulse" />
              ORBITAL RELAY ONLINE
            </span>
            <span className="font-mono text-[10px] text-(--color-ink-muted) tabular-nums">
              DHAKA · UTC+6
            </span>
          </div>

          {/* 3D Signal Beacon Viewport */}
          <div
            className="h-[220px] sm:h-[240px] w-full relative border-b border-(--color-border)"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse at 50% 55%, #151B27 0%, #0A0C10 80%)'
                  : 'radial-gradient(ellipse at 50% 55%, #E7ECF2 0%, #F5F6F7 80%)',
            }}
          >
            <CommBeaconCanvas theme={theme} liteMode={liteMode} />
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between gap-5 flex-1">
            <div>
              <h3 className="font-display font-extrabold text-2xl uppercase tracking-[0.03em] text-(--color-ink)">
                LET&apos;S ENGINEER SOMETHING REAL
              </h3>
              <p className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed mt-2">
                Whether you need a backend-heavy full-stack engineer, an AI agent systems builder,
                or a collaborator on a production platform—reach out directly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="mailto:shafim1638@gmail.com"
                className="clip-chamfer-sm py-3 px-4 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[11px] font-bold tracking-[0.15em] uppercase text-center transition-colors"
              >
                DIRECT EMAIL →
              </a>
              <a
                href={`${import.meta.env.BASE_URL}MD_Shahriar_Hossain_cv.pdf`}
                download
                className="py-3 px-4 border border-(--color-border-mid) bg-(--color-bg) hover:border-(--color-ink) font-mono text-[11px] tracking-[0.15em] uppercase text-(--color-ink) flex items-center justify-center gap-2 transition-colors"
              >
                <Download size={13} /> RESUME PDF
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
