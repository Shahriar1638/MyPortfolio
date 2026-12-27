import { motion } from 'framer-motion';
import { TechIcon } from './TechIcon';

export function SkillChip({ label, size = 'default', highlight = false }) {
  return (
    <motion.span
      whileHover={{ y: -1.5, scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className={`group/chip inline-flex items-center gap-1.5 font-mono uppercase whitespace-nowrap border transition-colors duration-200 select-none ${
        size === 'sm'
          ? 'px-2.5 py-1 text-[10px] tracking-[0.07em]'
          : 'px-3 py-1.5 text-[11px] tracking-[0.07em]'
      } ${
        highlight
          ? 'border-(--color-accent)/80 bg-(--color-accent)/10 text-(--color-ink)'
          : 'border-(--color-border) bg-(--color-bg) text-(--color-ink-secondary) hover:border-(--color-accent)/70 hover:text-(--color-ink) hover:bg-(--color-surface-2)/60'
      }`}
    >
      <TechIcon label={label} size={size === 'sm' ? 12 : 14} active={highlight} />
      <span>{label}</span>
    </motion.span>
  );
}
