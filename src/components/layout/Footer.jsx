export function Footer() {
  return (
    <footer className="w-full border-t border-(--color-border) bg-(--color-bg-alt)">
      <div className="max-w-screen-xl mx-auto px-6 md:px-12 py-7 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="clip-chamfer-badge bg-(--color-accent) text-(--color-on-accent) font-display font-extrabold text-xs px-2 py-0.5 tracking-widest">
            SH
          </span>
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-(--color-ink-muted)">
            MD SHAHRIAR HOSSAIN — {new Date().getFullYear()} // ALL SYSTEMS NOMINAL
          </p>
        </div>

        <p className="font-mono text-[10px] text-(--color-ink-secondary) tracking-[0.18em] uppercase">
          REACT 19 · THREE.JS WEBGL · GLSL SHADERS <span className="blink-cursor" />
        </p>
      </div>
    </footer>
  );
}
