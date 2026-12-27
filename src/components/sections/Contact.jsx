import { useState } from 'react';
import { Copy, Check, ArrowUpRight, Download, Radio } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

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

export function Contact() {
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopy = (code, val) => {
    navigator.clipboard?.writeText(val).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    });
  };

  return (
    <section id="contact" className="py-24 px-6 md:px-12 max-w-screen-xl mx-auto">
      <SectionHeader
        id="SYS-05"
        title="COMM RELAY"
        subtitle="Open for Software Engineering, Backend, Full-Stack, and AI Systems roles—remote or Dhaka-based."
        rightMeta="SIGNAL // ACTIVE"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Channel Matrix */}
        <div className="lg:col-span-8 border border-(--color-border) bg-(--color-surface) divide-y divide-(--color-border)">
          {CHANNELS.map((ch) => (
            <div
              key={ch.code}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-(--color-surface-2)/40 transition-colors"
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

        {/* Right: Quick Dispatch Card */}
        <div className="lg:col-span-4 tactical-frame border border-(--color-border) bg-(--color-surface) p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-(--color-ok) font-semibold">
                <Radio size={13} className="animate-pulse" />
                TRANSMISSION OPEN
              </span>
              <span className="font-mono text-[10px] text-(--color-ink-muted)">UTC+6</span>
            </div>

            <h3 className="font-display font-extrabold text-2xl uppercase tracking-[0.03em] text-(--color-ink)">
              LET&apos;S ENGINEER SOMETHING REAL
            </h3>
            <p className="font-body text-[13.5px] text-(--color-ink-secondary) leading-relaxed mt-2.5">
              Whether you need a backend-heavy full-stack engineer, an AI agent systems builder, or
              a technical collaborator on a production platform—reach out directly.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <a
              href="mailto:shafim1638@gmail.com"
              className="clip-chamfer-sm w-full py-3 px-4 bg-(--color-accent) text-(--color-on-accent) hover:bg-(--color-accent-hover) font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-center transition-colors"
            >
              SEND DIRECT EMAIL →
            </a>
            <a
              href="/MyPortfolio/MD_Shahriar_Hossain_cv.pdf"
              download
              className="w-full py-2.5 px-4 border border-(--color-border-mid) bg-(--color-bg) hover:border-(--color-ink) font-mono text-[11px] tracking-[0.16em] uppercase text-(--color-ink) flex items-center justify-center gap-2 transition-colors"
            >
              <Download size={13} /> DOWNLOAD RESUME PDF
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
