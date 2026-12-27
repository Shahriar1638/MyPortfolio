import { useEffect, useState } from 'react';
import { Download, Sun, Moon, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from './SideNav';

export function TopHudBar({ activeSection, theme, onToggleTheme, liteMode, onToggleLite }) {
  const [dhakaTime, setDhakaTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now);
        setDhakaTime(formatted);
      } catch {
        setDhakaTime('--:--:--');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const activeItem = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  return (
    <header className="fixed top-0 left-0 md:left-16 right-0 h-14 z-40 border-b border-(--color-border) bg-(--color-surface-glass) backdrop-blur-md px-4 md:px-8 flex items-center justify-between">
      {/* Left Breadcrumb */}
      <div className="flex items-center gap-3 pl-11 md:pl-0 min-w-0">
        <span className="w-2 h-2 bg-(--color-accent) rotate-45 shrink-0" />
        <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-(--color-ink-muted) truncate">
          SYS-{activeItem.code} <span className="text-(--color-ink-muted)/60">//</span>{' '}
          <strong className="text-(--color-ink) font-semibold">{activeItem.label}</strong>
        </span>
      </div>

      {/* Right Live Telemetry & Quick Controls */}
      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-4 pr-3 border-r border-(--color-border) font-mono text-[10px] tracking-[0.16em] text-(--color-ink-muted) tabular-nums">
          <span>DHAKA {dhakaTime} UTC+6</span>
          <span className="inline-flex items-center gap-1.5 text-(--color-ok)">
            <span className="w-1.5 h-1.5 rounded-full bg-(--color-ok)" />
            AVAILABLE FOR ROLES
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleLite}
          title={liteMode ? 'Enable Three.js 3D WebGL scenes' : 'Switch to low-power 2D mode'}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 border border-(--color-border) bg-(--color-surface) hover:border-(--color-accent) font-mono text-[10px] tracking-[0.14em] uppercase text-(--color-ink-secondary) transition-colors cursor-pointer"
        >
          <Sparkles size={12} className={liteMode ? 'text-(--color-ink-muted)' : 'text-(--color-data)'} />
          {liteMode ? '3D OFF' : '3D ON'}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center justify-center w-8 h-8 border border-(--color-border) bg-(--color-surface) hover:border-(--color-accent) transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun size={14} className="text-(--color-accent)" />
          ) : (
            <Moon size={14} className="text-(--color-ink)" />
          )}
        </button>

        <a
          href={`${import.meta.env.BASE_URL}MD_Shahriar_Hossain_cv.pdf`}
          download
          className="clip-chamfer-badge inline-flex items-center gap-1.5 px-3 py-1.5 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[10px] font-bold tracking-[0.16em] uppercase transition-colors"
        >
          <Download size={12} strokeWidth={2.3} />
          <span className="hidden sm:inline">CV PDF</span>
        </a>
      </div>
    </header>
  );
}
