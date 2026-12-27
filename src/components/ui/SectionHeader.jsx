import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export function SectionHeader({ id, title, subtitle, rightMeta }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.25 });

  return (
    <div ref={ref} className="mb-12">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-5 h-5 border border-(--color-accent) bg-(--color-surface) flex items-center justify-center shrink-0">
          <ArrowUpRight size={11} className="text-(--color-accent)" strokeWidth={2.5} />
        </div>
        <span className="font-mono text-[11px] tracking-[0.26em] text-(--color-accent) uppercase font-semibold">
          {id}
        </span>
        <div className="h-px flex-1 bg-(--color-border) relative overflow-hidden">
          <div className="scan-sweep" />
        </div>
        {rightMeta && (
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.2em] text-(--color-ink-muted) uppercase">
            {rightMeta}
          </span>
        )}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <motion.h2
          initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }}
          animate={
            isInView
              ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
              : { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }
          }
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] uppercase tracking-[0.02em] text-(--color-ink) leading-[0.95]"
        >
          <span className="text-(--color-ink-muted) font-medium mr-2">//</span>
          {title}
        </motion.h2>

        {subtitle && (
          <p className="font-body text-[13px] text-(--color-ink-secondary) max-w-md leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
