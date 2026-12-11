import type { ReactNode } from 'react';

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  inverse = false,
  id
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  inverse?: boolean;
  id?: string;
}) {
  return (
    <div className="reveal max-w-3xl">
      <p className={cx('eyebrow', inverse && '!text-teal-100')}>{eyebrow}</p>
      <h2 id={id} className={cx('display-title mt-3 text-3xl md:text-[2.6rem]', inverse ? 'text-white' : 'text-text-strong')}>
        {title}
      </h2>
      {lead ? (
        <p className={cx('mt-4 text-lg leading-8', inverse ? 'text-brand-100/85' : 'text-text-muted')}>{lead}</p>
      ) : null}
    </div>
  );
}

const TONES = {
  neutral: 'bg-surface-muted text-text-default border-border-default',
  accent: 'bg-accent-soft text-accent border-accent-tint',
  valid: 'bg-status-valid-soft text-status-valid border-transparent',
  issued: 'bg-status-issued-soft text-status-issued border-transparent',
  warning: 'bg-status-warning-soft text-status-warning border-transparent',
  draft: 'bg-status-draft-soft text-status-draft border-transparent',
  inverse: 'bg-white/10 text-white border-white/20'
} as const;

export function Pill({ tone = 'neutral', children, className }: { tone?: keyof typeof TONES; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-medium', TONES[tone], className)}>
      {children}
    </span>
  );
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx('min-w-0', className)}>
      <dt className="text-[0.68rem] font-semibold tracking-wider text-text-subtle uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-text-strong">{children}</dd>
    </div>
  );
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

export function formatDay(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function shortHash(value: string, head = 10, tail = 8) {
  return value.length > head + tail + 1 ? `${value.slice(0, head)}…${value.slice(-tail)}` : value;
}
