import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SectionBridge({ fromCode, toCode, label, accent = 'var(--color-accent)' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.bridge-rail',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'bottom 35%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.bridge-tag',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className="relative w-full py-5 px-6 md:px-12 bg-(--color-bg) border-y border-(--color-border)/70 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div className="max-w-screen-xl mx-auto flex items-center gap-4">
        <span className="bridge-tag font-mono text-[9.5px] tracking-[0.22em] uppercase text-(--color-ink-muted) shrink-0">
          {fromCode}
        </span>

        <div className="flex-1 h-px bg-(--color-border) relative overflow-hidden">
          <div
            className="bridge-rail origin-left absolute inset-0 h-full"
            style={{ backgroundColor: accent }}
          />
        </div>

        <span
          className="bridge-tag font-mono text-[9.5px] tracking-[0.22em] uppercase font-semibold px-2.5 py-0.5 border border-(--color-border) bg-(--color-surface) shrink-0"
          style={{ color: accent }}
        >
          {label}
        </span>

        <div className="hidden sm:block flex-1 h-px bg-(--color-border) relative overflow-hidden">
          <div
            className="bridge-rail origin-right absolute inset-0 h-full"
            style={{ backgroundColor: accent }}
          />
        </div>

        <span className="bridge-tag font-mono text-[9.5px] tracking-[0.22em] uppercase text-(--color-ink) font-semibold shrink-0">
          {toCode}
        </span>
      </div>
    </div>
  );
}
