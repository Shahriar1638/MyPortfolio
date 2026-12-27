import {
  Home,
  User,
  Workflow,
  Cpu,
  FolderKanban,
  Radio,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

export const NAV_ITEMS = [
  { id: 'hero', code: '00', icon: Home, label: 'OVERVIEW' },
  { id: 'about', code: '01', icon: User, label: 'OPERATOR' },
  { id: 'ai-lifecycle', code: '02', icon: Workflow, label: 'AI SDLC' },
  { id: 'skills', code: '03', icon: Cpu, label: 'TOPOLOGY' },
  { id: 'projects', code: '04', icon: FolderKanban, label: 'ARCHIVES' },
  { id: 'contact', code: '05', icon: Radio, label: 'COMM RELAY' },
];

export function SideNav({
  activeSection,
  scrollProgress,
  theme,
  onToggleTheme,
  liteMode,
  onToggleLite,
}) {
  return (
    <nav
      className="hidden md:flex fixed left-0 top-0 h-screen w-16 hover:w-60 bg-(--color-bg) border-r border-(--color-border) flex-col z-50 select-none group transition-[width] duration-300 ease-out overflow-hidden"
      aria-label="Primary section navigation"
    >
      {/* Top Identity Emblem */}
      <a
        href="#hero"
        className="h-14 w-full flex items-center border-b border-(--color-border) bg-(--color-surface) shrink-0"
      >
        <div className="w-16 min-w-[64px] flex justify-center items-center">
          <span className="clip-chamfer-badge bg-(--color-accent) text-(--color-on-accent) font-display font-extrabold text-[15px] tracking-[0.06em] px-2 py-0.5">
            SH
          </span>
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pl-1">
          <div className="font-display font-bold text-[15px] tracking-[0.12em] uppercase text-(--color-ink) leading-none">
            SHAHRIAR
          </div>
          <div className="font-mono text-[9px] tracking-[0.18em] text-(--color-ink-muted) uppercase mt-0.5">
            SYS // PORTFOLIO
          </div>
        </div>
      </a>

      {/* Navigation Rail */}
      <div className="flex flex-col flex-1 w-full py-2 relative">
        {/* Scroll Progress Track */}
        <div
          className="absolute right-0 top-0 w-[2px] h-full bg-(--color-border)/40 pointer-events-none"
          aria-hidden="true"
        >
          <div
            className="w-full bg-(--color-accent) transition-[height] duration-150"
            style={{ height: `${Math.max(4, scrollProgress * 100)}%` }}
          />
        </div>

        {NAV_ITEMS.map(({ id, code, icon: Icon, label }) => {
          const isActive = activeSection === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center w-full h-12 transition-colors duration-150 relative ${
                isActive ? 'bg-(--color-surface)' : 'hover:bg-(--color-surface)/60'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-(--color-accent)" />
              )}

              <div className="w-16 min-w-[64px] flex justify-center items-center">
                <Icon
                  size={17}
                  strokeWidth={isActive ? 2.2 : 1.6}
                  className={isActive ? 'text-(--color-accent)' : 'text-(--color-ink-muted)'}
                />
              </div>

              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-2.5 whitespace-nowrap">
                <span className="font-mono text-[10px] text-(--color-ink-muted) tabular-nums">
                  {code}
                </span>
                <span
                  className={`font-mono text-[11px] tracking-[0.16em] ${
                    isActive ? 'text-(--color-ink) font-semibold' : 'text-(--color-ink-secondary)'
                  }`}
                >
                  {label}
                </span>
              </div>
            </a>
          );
        })}
      </div>

      {/* Bottom Controls: Theme, 3D Mode, GitHub */}
      <div className="border-t border-(--color-border) w-full bg-(--color-bg-alt) shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle dark and light surface theme"
          className="flex items-center w-full h-11 hover:bg-(--color-surface) transition-colors cursor-pointer"
        >
          <div className="w-16 min-w-[64px] flex justify-center items-center">
            {theme === 'dark' ? (
              <Sun size={16} className="text-(--color-accent)" />
            ) : (
              <Moon size={16} className="text-(--color-ink)" />
            )}
          </div>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-mono text-[10px] tracking-[0.16em] uppercase text-(--color-ink-secondary) whitespace-nowrap">
            {theme === 'dark' ? 'PAPER MODE' : 'OBSIDIAN MODE'}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLite}
          aria-label="Toggle 3D WebGL visual mode"
          className="flex items-center w-full h-11 hover:bg-(--color-surface) transition-colors cursor-pointer border-t border-(--color-border)/60"
        >
          <div className="w-16 min-w-[64px] flex justify-center items-center">
            <Sparkles
              size={15}
              className={liteMode ? 'text-(--color-ink-muted)' : 'text-(--color-data)'}
            />
          </div>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-mono text-[10px] tracking-[0.16em] uppercase text-(--color-ink-secondary) whitespace-nowrap">
            {liteMode ? '3D: LITE OFF' : '3D: WEBGL ON'}
          </span>
        </button>

        <a
          href="https://github.com/Shahriar1638"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          className="flex items-center w-full h-11 hover:bg-(--color-surface) transition-colors border-t border-(--color-border)/60"
        >
          <div className="w-16 min-w-[64px] flex justify-center items-center">
            <FaGithub size={16} className="text-(--color-ink-muted)" />
          </div>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 font-mono text-[10px] tracking-[0.16em] uppercase text-(--color-ink-secondary) whitespace-nowrap">
            GITHUB // 1638
          </span>
        </a>
      </div>
    </nav>
  );
}
