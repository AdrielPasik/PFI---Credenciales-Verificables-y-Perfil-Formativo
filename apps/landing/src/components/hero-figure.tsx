import { BadgeCheck, BookOpen, Fingerprint, GraduationCap, Target } from 'lucide-react';

import { cx, formatDay, shortHash } from '@/components/ui';
import data from '@/data/landing-data.json';

/**
 * Figura de la portada: la trayectoria real del titular leída de izquierda a derecha.
 * Formación (credenciales emitidas) → evidencia (hilos) → perfil formativo → oportunidad.
 * Solo usa datos preservados: las cuatro credenciales son las que el análisis del objetivo
 * citó como evidencia; el perfil y el resultado son los históricos, sin modificar.
 */

const featured = data.featuredCredential;
const verification = data.historicalVerification;
const results = data.reasoning.results;
const supported = data.reasoning.stateSummary.supportedCount;

const cited = new Set(results.flatMap((result) => result.evidence.map((evidence) => evidence.credentialTitle)));
const ORDER = ['Ingeniería de Datos I', featured.title, 'Análisis de datos con Python para negocios', 'Análisis y Visualización de Datos con Power BI'];
export const SOURCES = ORDER.map((title) => data.wallet.find((item) => item.title === title)).filter(
  (item): item is (typeof data.wallet)[number] => Boolean(item && cited.has(item.title))
);
const others = data.wallet.length - SOURCES.length;

const TYPE: Record<string, { label: string; kind: string }> = {
  academic_subject: { label: 'Materia', kind: 'académica' },
  course: { label: 'Curso', kind: 'complementaria' }
};

const d = (value: number) => ({ '--d': value }) as React.CSSProperties;

/* Geometría en el sistema de la figura (600 × 540); las cajas HTML usan los mismos porcentajes. */
const W = 600;
const H = 540;
const SLOTS = [
  { top: 34, height: 66 },
  { top: 116, height: 162 },
  { top: 294, height: 66 },
  { top: 376, height: 66 }
];
const PROFILE = { x: 286, y: 168, w: 136, h: 164 };
const GOAL = { x: 452, y: 150, w: 148, h: 200 };
const SOURCE_RIGHT = 232;
const pct = (value: number, total: number) => `${(value / total) * 100}%`;

function SourceCard({ item, index }: { item: (typeof SOURCES)[number]; index: number }) {
  const slot = SLOTS[index];
  const isFeatured = item.title === featured.title;
  const type = TYPE[item.type] ?? { label: 'Credencial', kind: '' };
  return (
    <div
      aria-hidden
      className={cx(
        'fig-in absolute left-0 overflow-hidden rounded-card border',
        isFeatured ? 'border-border-default bg-surface p-4 shadow-[0_24px_48px_-20px_rgba(2,12,27,0.7)]' : 'border-white/12 bg-[#13294a] px-3.5 py-3 text-white'
      )}
      style={{ top: pct(slot.top, H), height: pct(slot.height, H), width: pct(SOURCE_RIGHT, W), ...d(2 + index) }}
    >
      <p className={cx('flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-wider uppercase', isFeatured ? 'text-accent' : 'text-teal-100/80')}>
        {item.type === 'academic_subject' ? <GraduationCap className="size-3" aria-hidden /> : <BookOpen className="size-3" aria-hidden />}
        {type.label} · {type.kind}
      </p>
      <p className={cx('mt-1 font-semibold leading-snug', isFeatured ? 'text-[0.95rem] text-text-strong' : 'truncate text-[0.8rem]')}>{item.title}</p>
      <p className={cx('truncate text-[0.7rem]', isFeatured ? 'mt-0.5 text-text-muted' : 'text-brand-100/70')}>{item.issuerName}</p>
      {isFeatured ? (
        <>
          <p className="mt-2.5 flex items-center gap-1.5 rounded-control bg-surface-muted px-2 py-1.5 text-[0.68rem] text-text-default">
            <Fingerprint className="size-3 shrink-0 text-accent" aria-hidden />
            <span className="mono truncate">{shortHash(verification.canonicalHash, 10, 6)}</span>
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] font-semibold text-status-valid">
            <BadgeCheck className="size-3.5" aria-hidden /> Firma verificada el {formatDay(verification.observedAt)}
          </p>
        </>
      ) : null}
    </div>
  );
}

function Requirements({ compact = false }: { compact?: boolean }) {
  return (
    <span className={cx('flex flex-wrap gap-1', compact ? 'mt-2' : 'mt-3')} aria-hidden>
      {results.map((result, index) => (
        <span
          key={result.id}
          className={cx('req-dot size-2.5 rounded-full', result.finalState === 'SUPPORTED' ? 'bg-accent-solid' : 'border border-dashed border-text-subtle')}
          style={d(index)}
        />
      ))}
    </span>
  );
}

/** Versión espacial (≥ 640 px): las capas conectadas por el hilo de evidencia. */
export function TrajectoryFigure() {
  const profileMid = PROFILE.y + PROFILE.h / 2;
  return (
    <figure className="hero-figure relative hidden w-full sm:block" style={{ aspectRatio: `${W} / ${H}` }}>
      <figcaption className="sr-only">
        La trayectoria de Adriel: cuatro credenciales citadas como evidencia, el perfil formativo que integra nueve credenciales y el
        objetivo Data Engineer Junior con {supported} de {results.length} requisitos respaldados.
      </figcaption>

      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" fill="none" aria-hidden>
        {SOURCES.map((item, index) => {
          const slot = SLOTS[index];
          const y = slot.top + slot.height / 2;
          return (
            <g key={item.title}>
              <path className="fig-thread" style={d(index)} pathLength={1} d={`M${SOURCE_RIGHT} ${y} C ${SOURCE_RIGHT + 34} ${y}, ${PROFILE.x - 30} ${profileMid}, ${PROFILE.x} ${profileMid}`} />
              <circle className="fig-node" style={d(index)} cx={SOURCE_RIGHT} cy={y} r="3.5" />
            </g>
          );
        })}
        <path className="fig-thread fig-thread-strong" style={d(5)} pathLength={1} d={`M${PROFILE.x + PROFILE.w} ${profileMid} L ${GOAL.x} ${profileMid}`} />
        <circle className="fig-ring" style={d(5)} cx={PROFILE.x + PROFILE.w} cy={profileMid} r="6" />
        <circle className="fig-node" style={d(5)} cx={GOAL.x} cy={profileMid} r="3.5" />
      </svg>

      {SOURCES.map((item, index) => (
        <SourceCard key={item.title} item={item} index={index} />
      ))}
      <p aria-hidden className="fig-in absolute left-0 text-[0.7rem] text-brand-100/75" style={{ top: pct(452, H), ...d(6) }}>
        + {others} credenciales más en la wallet
      </p>

      <div
        aria-hidden
        className="fig-pop absolute grid content-center rounded-[1.4rem] border border-teal-100/40 bg-[#0e2a49] p-4 text-white shadow-[0_0_0_6px_rgba(143,213,217,0.06)]"
        style={{ left: pct(PROFILE.x, W), top: pct(PROFILE.y, H), width: pct(PROFILE.w, W), height: pct(PROFILE.h, H), ...d(7) }}
      >
        <p className="text-[0.62rem] font-semibold tracking-wider text-teal-100 uppercase">Perfil formativo</p>
        <p className="mt-2 text-2xl leading-none font-bold">{data.profile.credentialsCount}</p>
        <p className="text-[0.7rem] text-brand-100/85">credenciales integradas</p>
        <p className="mt-2 text-[0.7rem] leading-4 text-brand-100/85">
          {data.profile.totalOfficialHours} h oficiales
          <br />
          {data.profile.areas.length} áreas
        </p>
      </div>

      <div
        aria-hidden
        className="fig-in absolute rounded-card border border-border-default bg-surface p-4 text-text-strong shadow-[0_24px_48px_-20px_rgba(2,12,27,0.7)]"
        style={{ left: pct(GOAL.x, W), top: pct(GOAL.y, H), width: pct(GOAL.w, W), height: pct(GOAL.h, H), ...d(9) }}
      >
        <p className="flex items-center gap-1.5 text-[0.62rem] font-semibold tracking-wider text-accent uppercase">
          <Target className="size-3" aria-hidden /> Oportunidad
        </p>
        <p className="mt-1.5 text-[0.95rem] leading-snug font-semibold">{data.objective.title}</p>
        <p className="text-[0.68rem] text-text-muted">Búsqueda laboral</p>
        <span className="mt-3 flex flex-wrap gap-1" aria-hidden>
          {results.map((result, index) => (
            <span
              key={result.id}
              className={cx('req-dot size-3 rounded-full', result.finalState === 'SUPPORTED' ? 'bg-accent-solid' : 'border border-dashed border-text-subtle')}
              style={d(index)}
            />
          ))}
        </span>
        <p className="mt-2 text-[0.72rem] leading-4 text-text-default">
          <strong className="font-semibold text-text-strong">
            {supported} de {results.length}
          </strong>{' '}
          requisitos respaldados
        </p>
        <p className="mt-1 text-[0.65rem] leading-4 text-text-muted">1 no evaluable con evidencia formativa</p>
      </div>

      <ol className="absolute inset-x-0 flex text-[0.62rem] font-semibold tracking-[0.18em] text-teal-100/80 uppercase" style={{ top: pct(500, H) }} aria-hidden>
        <li className="text-left" style={{ width: pct(SOURCE_RIGHT, W) }}>Formación</li>
        <li className="text-center" style={{ width: pct(PROFILE.x - SOURCE_RIGHT, W) }}>Evidencia</li>
        <li className="text-center" style={{ width: pct(PROFILE.w, W) }}>Perfil</li>
        <li className="text-right" style={{ width: pct(W - PROFILE.x - PROFILE.w, W) }}>Oportunidad</li>
      </ol>
    </figure>
  );
}

/** Versión compacta (< 640 px): la misma secuencia, en vertical. */
export function TrajectoryStack() {
  return (
    <div className="hero-stack relative mt-10 sm:hidden" aria-hidden>
      <span className="stack-thread absolute top-6 bottom-10 left-[0.95rem] w-px" />
      <p className="hero-stack-label">Formación</p>
      <div className="mt-2 grid grid-cols-2 gap-2 pl-8">
        {SOURCES.map((item, index) => (
          <div
            key={item.title}
            className={cx('fig-in rounded-control border px-2.5 py-2', item.title === featured.title ? 'border-accent-tint bg-surface text-text-strong' : 'border-white/12 bg-[#13294a] text-white')}
            style={d(2 + index)}
          >
            <p className={cx('text-[0.58rem] font-semibold tracking-wider uppercase', item.title === featured.title ? 'text-accent' : 'text-teal-100/80')}>
              {(TYPE[item.type] ?? { label: 'Credencial' }).label}
            </p>
            <p className="line-clamp-2 text-[0.72rem] leading-4 font-semibold">{item.title}</p>
          </div>
        ))}
      </div>
      <p className="hero-stack-label mt-4">Perfil</p>
      <div className="fig-pop mt-2 ml-8 rounded-control border border-teal-100/40 bg-[#0e2a49] px-3 py-2.5 text-white" style={d(7)}>
        <p className="text-sm font-semibold">
          {data.profile.credentialsCount} credenciales · {data.profile.totalOfficialHours} h · {data.profile.areas.length} áreas
        </p>
      </div>
      <p className="hero-stack-label mt-4">Oportunidad</p>
      <div className="fig-in mt-2 ml-8 rounded-control border border-border-default bg-surface px-3 py-2.5 text-text-strong" style={d(9)}>
        <p className="text-sm font-semibold">{data.objective.title}</p>
        <Requirements compact />
        <p className="mt-1.5 text-xs text-text-default">
          <strong className="font-semibold">
            {supported} de {results.length}
          </strong>{' '}
          requisitos respaldados
        </p>
      </div>
    </div>
  );
}
