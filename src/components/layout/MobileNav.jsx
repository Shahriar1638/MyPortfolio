import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from './SideNav';

export function MobileNav({
  activeSection,
  theme,
  onToggleTheme,
  liteMode,
  onToggleLite,
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="fixed top-2.5 left-3 z-50 md:hidden w-9 h-9 flex items-center justify-center bg-(--color-surface) border border-(--color-border) text-(--color-ink)"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu size={18} strokeWidth={1.75} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-0 z-[70] bg-(--color-bg) flex flex-col"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="h-14 flex items-center justify-between px-5 border-b border-(--color-border) bg-(--color-surface)">
              <span className="font-display font-extrabold text-lg tracking-[0.12em] uppercase text-(--color-ink)">
                SHAHRIAR <span className="text-(--color-accent)">//</span> NAV
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 flex items-center justify-center border border-(--color-border) text-(--color-ink)"
              >
                <X size={18} />
              </button>
            </div>

            <ul className="flex flex-col flex-1 overflow-y-auto">
              {NAV_ITEMS.map(({ id, code, label, icon: Icon }, i) => {
                const isActive = activeSection === id;
                return (
                  <motion.li
                    key={id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <a
                      href={`#${id}`}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between px-6 py-4 border-b border-(--color-border) transition-colors ${
                        isActive
                          ? 'bg-(--color-accent) text-(--color-on-accent) font-bold'
                          : 'bg-(--color-bg) text-(--color-ink) hover:bg-(--color-surface)'
                      }`}
                    >
                      <span className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase">
                        <Icon size={16} />
                        <span>{code}</span>
                        <span>{label}</span>
                      </span>
                      <span className="font-mono text-xs">→</span>
                    </a>
                  </motion.li>
                );
              })}
            </ul>

            <div className="p-4 border-t border-(--color-border) bg-(--color-surface) grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex items-center justify-center gap-2 py-2.5 border border-(--color-border) bg-(--color-bg) font-mono text-[11px] uppercase tracking-[0.14em] text-(--color-ink)"
              >
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                {theme === 'dark' ? 'Paper' : 'Obsidian'}
              </button>
              <button
                type="button"
                onClick={onToggleLite}
                className="flex items-center justify-center gap-2 py-2.5 border border-(--color-border) bg-(--color-bg) font-mono text-[11px] uppercase tracking-[0.14em] text-(--color-ink)"
              >
                <Sparkles size={14} />
                {liteMode ? '3D Off' : '3D On'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
