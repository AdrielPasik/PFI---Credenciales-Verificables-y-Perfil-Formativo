'use client';

import { ChevronDown, CircleCheck, CircleDashed, FileText, History, Quote, Route } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useShowcaseNav } from '@/components/showcase/showcase-nav';
import { TracePanel } from '@/components/showcase/trace-panel';
import { buildTrace } from '@/lib/trace';

import { Pill, cx, formatDay } from '@/components/ui';
import data from '@/data/landing-data.json';

const STATE: Record<string, { label: string; tone: 'valid' | 'draft' | 'warning' }> = {
  SUPPORTED: { label: 'Respaldado por la evidencia', tone: 'valid' },
  PARTIALLY_SUPPORTED: { label: 'Respaldado parcialmente', tone: 'warning' },
  INSUFFICIENT_EVIDENCE: { label: 'Evidencia insuficiente', tone: 'warning' },
  ABSTAIN: { label: 'Sin conclusión confiable', tone: 'draft' },
  NOT_ASSESSABLE: { label: 'No evaluable con evidencia formativa', tone: 'draft' }
};

const focusTitle = data.featuredCredential.title;
const summary = data.reasoning.stateSummary;

/** Ejemplos conceptuales de requisitos para otros tipos de objetivo. No son resultados de Scope. */
const OTHER_GOALS = [
  ['Beca', 'Formación previa en estadística o análisis de datos.'],
  ['Admisión', 'Bases de programación y bases de datos.'],
  ['Equivalencia', 'Contenidos de modelado relacional y SQL.']
] as const;

/** Credenciales cuyas citas usó el análisis, en orden de aparición, con su cantidad de citas. */
const SOURCES = (() => {
  const counts = new Map<string, { issuer: string; citations: number }>();
  data.reasoning.results.forEach((result) =>
    result.evidence.forEach((evidence) => {
      const entry = counts.get(evidence.credentialTitle) ?? { issuer: evidence.issuerName, citations: 0 };
      entry.citations += 1;
      counts.set(evidence.credentialTitle, entry);
    })
  );
  return [...counts.entries()].map(([title, entry]) => ({ title, ...entry }));
})();

function trimContext(text: string | null, side: 'before' | 'after') {
  if (!text) return '';
  // Los contextos son recortes del documento: siempre se marcan como tales.
  const clean = text.replace(/\s+/g, ' ').trim();
  return side === 'before' ? `…${clean.slice(-110)}` : `${clean.slice(0, 110)}…`;
}

export function StepObjective() {
  const { intent } = useShowcaseNav();
  const [selected, setSelected] = useState(0);
  const [openEvidence, setOpenEvidence] = useState<number | null>(null);

  // Llegada desde otra etapa (p. ej. el paso 4): abre el requisito y, si corresponde, la traza de ese fragmento.
  useEffect(() => {
    if (intent?.requirementIndex === undefined) return;
    const target = data.reasoning.results[intent.requirementIndex];
    if (!target) return;
    setSelected(intent.requirementIndex);
    const match = intent.excerpt ? target.evidence.findIndex((evidence) => evidence.excerpt === intent.excerpt) : -1;
    setOpenEvidence(match >= 0 ? match : null);
  }, [intent]);

  // Indicador que se desliza hasta el requisito elegido: el cambio de foco se ve, no salta.
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const node = itemRefs.current[selected];
      if (node) setIndicator({ top: node.offsetTop, height: node.offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [selected]);

  function pick(index: number) {
    setSelected(index);
    setOpenEvidence(null);
  }
  const result = data.reasoning.results[selected];
  const requirement = data.objective.requirements.find((item) => item.id === result.id);
  const state = STATE[result.finalState] ?? { label: result.finalState, tone: 'draft' as const };

  return (
    <div className="rounded-card border border-border-default bg-surface">
      <div className="flex flex-col gap-4 border-b border-border-default p-5 md:flex-row md:items-start md:justify-between md:p-6">
        <div>
          <p className="text-sm font-semibold text-accent">Búsqueda laboral</p>
          <h4 className="mt-1 text-2xl font-bold tracking-tight text-text-strong">{data.objective.title}</h4>
          <p className="mt-1 text-sm text-text-muted">
            {data.objective.requirements.length} requisitos confirmados · analizado el {formatDay(data.reasoning.analyzedOn)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          <Pill tone="valid">{summary.supportedCount} respaldados</Pill>
          <Pill tone="draft">{summary.notAssessableCount} no evaluable con evidencia formativa</Pill>
        </div>
      </div>
      <p className="flex items-start gap-2 border-b border-border-default bg-surface-muted px-5 py-3 text-xs leading-5 text-text-muted md:px-6">
        <History className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          <span className="em">Resultado histórico real</span> del análisis de Scope. Los estados, las conclusiones y las citas se
          muestran sin modificar; solo se generalizó el título del aviso. <span className="em">No hay puntajes ni porcentajes</span>:
          los recuentos describen la evidencia.
        </span>
      </p>

      <details className="group border-b border-border-default px-5 py-3 md:px-6">
        <summary className="cursor-pointer list-none text-sm text-text-muted marker:hidden">
          <span className="font-semibold text-text-strong">Un caso real de una capacidad general.</span> El mismo análisis
          sirve para becas, admisiones o equivalencias.{' '}
          <span className="font-semibold text-link group-open:hidden">Ver ejemplos</span>
        </summary>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {OTHER_GOALS.map(([type, requirement]) => (
            <li key={type} className="rounded-control border border-dashed border-border-strong p-3 text-sm">
              <span className="text-xs font-semibold text-accent">{type}</span>
              <p className="mt-1 leading-5 text-text-default">«{requirement}»</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-text-subtle">Requisitos ilustrativos, escritos para esta página: no son análisis realizados por Scope.</p>
      </details>

      <div className="border-b border-border-default px-5 py-4 md:px-6">
        <p className="text-xs font-semibold tracking-wider text-text-subtle uppercase">Evidencia tomada de {SOURCES.length} credenciales</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {SOURCES.map((source, index) => (
            <li
              key={source.title}
              style={{ '--i': index } as React.CSSProperties}
              className={cx(
                'trace-step inline-flex max-w-full items-center gap-2 rounded-pill border px-3 py-1 text-xs',
                source.title === focusTitle ? 'border-accent bg-accent-soft text-text-strong' : 'border-border-default text-text-default'
              )}
            >
              <span className="truncate font-semibold">{source.title}</span>
              <span className="shrink-0 text-text-subtle">{source.citations} {source.citations === 1 ? 'fragmento' : 'fragmentos'}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        <ol className="relative space-y-1 border-b border-border-default p-3 md:border-r md:border-b-0" aria-label="Requisitos">
          {indicator ? (
            <li aria-hidden className="req-indicator pointer-events-none absolute inset-x-3 rounded-control bg-accent-soft" style={{ top: indicator.top, height: indicator.height }}>
              <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />
            </li>
          ) : null}
          {data.reasoning.results.map((item, index) => {
            const supported = item.finalState === 'SUPPORTED';
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={index === selected}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  onClick={() => pick(index)}
                  className={cx('relative flex w-full items-start gap-3 rounded-control px-3 py-2.5 text-left transition', index === selected ? '' : 'hover:bg-surface-muted')}
                >
                  {supported ? (
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-status-valid" aria-label="Respaldado" />
                  ) : (
                    <CircleDashed className="mt-0.5 size-4 shrink-0 text-text-subtle" aria-label="No evaluable" />
                  )}
                  <span className="text-sm leading-5 text-text-strong">{item.text}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div key={result.id} className="stage-enter min-w-0 p-5 md:p-6">
          <p className="text-xs font-semibold tracking-wider text-text-subtle uppercase">Requisito {selected + 1}</p>
          <h4 className="mt-1 text-lg font-semibold text-text-strong">{result.text}</h4>
          <div className="mt-3">
            <Pill tone={state.tone}>{state.label}</Pill>
          </div>
          {requirement ? (
            <p className="mt-4 rounded-control border-l-2 border-accent bg-surface-muted px-3 py-2 text-sm text-text-muted">
              Del aviso: «{requirement.sourceQuote.replace(/^•\s*/, '').trim()}»
            </p>
          ) : null}
          {result.finalState === 'NOT_ASSESSABLE' ? (
            <p className="mt-4 text-sm leading-6 text-text-default">
              «No se evalúa con credenciales formativas.» Scope lo declara en lugar de forzar una conclusión, aunque haya
              evidencia relacionada.
            </p>
          ) : null}

          <p className="mt-6 text-sm font-semibold text-text-strong">
            {result.finalState === 'SUPPORTED' ? 'Evidencia citada' : 'Evidencia revisada'} ({result.evidence.length})
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-text-subtle">
            <Route className="size-3.5 text-accent" aria-hidden /> Elegí una evidencia para seguirla hasta su fuente.
          </p>
          <ul className="mt-3 space-y-3">
            {result.evidence.map((evidence, index) => {
              const open = openEvidence === index;
              const trace = open ? buildTrace(selected, index) : null;
              const panelId = `traza-${result.id}-${index}`;
              return (
                <li key={index} className={cx('evidence-card rounded-control border transition', open ? 'border-accent shadow-card' : evidence.credentialTitle === focusTitle ? 'border-accent-tint' : 'border-border-default')}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={open ? panelId : undefined}
                    onClick={() => setOpenEvidence(open ? null : index)}
                    className="group block w-full rounded-control p-4 text-left"
                  >
                    <span className="flex items-start gap-2 text-sm leading-6 text-text-muted">
                      <Quote className="mt-1 size-3.5 shrink-0 text-accent" aria-hidden />
                      <span>
                        {trimContext(evidence.contextBefore, 'before')}{' '}
                        <mark className="highlight-mark">{evidence.excerpt}</mark>{' '}
                        {trimContext(evidence.contextAfter, 'after')}
                      </span>
                    </span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-subtle">
                      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-text-strong">
                        <FileText className="size-3.5" aria-hidden /> {evidence.credentialTitle}
                      </span>
                      <span>{evidence.issuerName}</span>
                      <span>{evidence.sourceKind === 'DOCUMENT' ? `Documento${evidence.pageNumber ? `, pág. ${evidence.pageNumber}` : ''}` : 'Texto declarado'}</span>
                      {evidence.credentialTitle === focusTitle ? <span className="rounded-pill bg-accent-soft px-2 py-0.5 font-semibold text-accent">Credencial del recorrido</span> : null}
                      <span className="ml-auto inline-flex items-center gap-1 font-semibold text-link">
                        {open ? 'Cerrar traza' : 'Seguir hasta la fuente'}
                        <ChevronDown className={cx('size-3.5 transition-transform', open && 'rotate-180')} aria-hidden />
                      </span>
                    </span>
                  </button>
                  {trace ? (
                    <div className="px-3 pb-3 md:px-4 md:pb-4">
                      <TracePanel trace={trace} id={panelId} />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
