const STATUS_STYLES = {
  live: { label: 'LIVE', color: 'var(--color-ok)', pulse: true },
  production: { label: 'PROD SYSTEM', color: 'var(--color-accent)', pulse: true },
  demo: { label: 'PROD DEMO', color: 'var(--color-data)', pulse: false },
  wip: { label: 'ACTIVE THESIS', color: 'var(--color-amber)', pulse: true },
  complete: { label: 'VERIFIED', color: 'var(--color-ink-secondary)', pulse: false },
};

export function StatusChip({ status = 'complete' }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.complete;
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase px-2 py-0.5 border border-(--color-border) bg-(--color-bg)">
      <span className="relative flex h-1.5 w-1.5">
        {cfg.pulse && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-70"
            style={{ backgroundColor: cfg.color }}
          />
        )}
        <span
          className="relative inline-flex rounded-full h-1.5 w-1.5"
          style={{ backgroundColor: cfg.color }}
        />
      </span>
      <span style={{ color: cfg.color }} className="font-semibold">
        {cfg.label}
      </span>
    </span>
  );
}
