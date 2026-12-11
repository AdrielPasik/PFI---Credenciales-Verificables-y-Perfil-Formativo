'use client';

import { Info, Quote, Sparkles, TriangleAlert } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';

import { useShowcaseNav } from '@/components/showcase/showcase-nav';

import { Pill, cx, formatDay } from '@/components/ui';
import data from '@/data/landing-data.json';

const credential = data.featuredCredential;
const analysis = credential.semanticAnalysis;

const QUALITY: Record<string, string> = {
  area_assignment_low_confidence: 'Asignación de áreas con confianza baja',
  semantic_quality_low: 'Calidad semántica baja de la fuente',
  skills_detection_reliability_medium: 'Detección de habilidades con confiabilidad media',
  hours_distribution_reliability_low_or_absent: 'Sin distribución confiable de horas por área',
  no_curricular_sections_detected: 'La fuente no tiene secciones curriculares'
};

const SOURCE_LINES = [
  credential.description,
  ...credential.credentialSubject.learningOutcomes.filter((line) => line.startsWith('•'))
];

/**
 * Anclajes reales: fragmentos de esta credencial que el razonamiento sobre el
 * objetivo citó textualmente como evidencia. Solo se usan los que aparecen tal
 * cual en la fuente mostrada.
 */
const ANCHORS = (() => {
  const byExcerpt = new Map<string, { n: number; supported: boolean }[]>();
  data.reasoning.results.forEach((result, index) => {
    result.evidence
      .filter((evidence) => evidence.credentialTitle === credential.title)
      .forEach((evidence) => {
        if (!SOURCE_LINES.some((line) => line.includes(evidence.excerpt))) return;
        const requirements = byExcerpt.get(evidence.excerpt) ?? [];
        if (!requirements.some((item) => item.n === index + 1)) requirements.push({ n: index + 1, supported: result.finalState === 'SUPPORTED' });
        byExcerpt.set(evidence.excerpt, requirements);
      });
  });
  return [...byExcerpt.entries()].map(([excerpt, requirements], index) => ({ id: index, excerpt, requirements }));
})();

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

type Mode = 'evidence' | 'terms';

function Highlighted({ text, patterns, strong }: { text: string; patterns: string[]; strong: boolean }) {
  if (patterns.length === 0) return <>{text}</>;
  const regex = new RegExp(`(${patterns.map(escape).join('|')})`, 'gi');
  const lowered = patterns.map((pattern) => pattern.toLowerCase());
  return (
    <>
      {text.split(regex).map((part, index) =>
        lowered.includes(part.toLowerCase()) ? (
          <mark key={index} className={strong ? 'highlight-mark' : 'term-mark'}>
            {part}
          </mark>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        )
      )}
    </>
  );
}

function ChipGroup({ title, items, active, onPick }: { title: string; items: string[]; active: string | null; onPick: (value: string | null) => void }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wider text-text-subtle uppercase">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={active === item}
            onClick={() => onPick(active === item ? null : item)}
            onMouseEnter={() => onPick(item)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-control border px-3 py-1.5 text-sm transition',
              active === item ? 'border-accent bg-accent-soft text-text-strong' : 'border-border-strong bg-surface text-text-strong hover:border-border-emphasis'
            )}
          >
            {item}
            <span className="rounded-pill bg-accent-tint px-1.5 text-[0.62rem] font-semibold text-accent" aria-label="inferido por el análisis">
              IA
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function StepSemantic() {
  const [mode, setMode] = useState<Mode>('evidence');
  const [term, setTerm] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const { goTo, intent } = useShowcaseNav();

  // Llegada desde la traza del paso 5: fija el fragmento correspondiente.
  useEffect(() => {
    if (!intent?.excerpt) return;
    const match = ANCHORS.find((item) => item.excerpt === intent.excerpt);
    if (!match) return;
    setMode('evidence');
    setPinned(match.id);
    setAnchor(match.id);
  }, [intent]);

  const patterns = useMemo(() => {
    const focus = anchor ?? pinned;
    if (mode === 'evidence') return ANCHORS.filter((item) => focus === null || item.id === focus).map((item) => item.excerpt);
    return term ? [term] : [];
  }, [mode, term, anchor, pinned]);

  const termHits = term ? SOURCE_LINES.join(' ').toLowerCase().split(term.toLowerCase()).length - 1 : 0;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="rounded-card border border-border-default bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-semibold text-text-strong">Fuente analizada</h4>
          <Pill>Texto declarado del curso</Pill>
        </div>
        <p className="mt-2 text-xs leading-5 text-text-subtle">
          El curso no tenía un PDF vigente, así que Scope analizó el texto declarado por la institución.
        </p>

        <div role="radiogroup" aria-label="Qué resaltar en la fuente" className="mt-5 grid grid-cols-2 gap-1 rounded-control border border-border-default bg-surface-muted p-1 text-sm">
          {(
            [
              ['evidence', 'Evidencia usada'],
              ['terms', 'Términos del análisis']
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => {
                setMode(value);
                setTerm(null);
                setAnchor(null);
                setPinned(null);
              }}
              className={cx('rounded-[calc(var(--radius-control)-4px)] px-3 py-2 font-semibold transition', mode === value ? 'bg-surface text-text-strong shadow-sm' : 'text-text-muted hover:text-text-strong')}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-text-muted" aria-live="polite">
          <Info className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden />
          {mode === 'evidence'
            ? `Fragmentos exactos de este curso que el análisis del objetivo laboral usó como evidencia (${ANCHORS.length}).`
            : term
              ? termHits > 0
                ? `Coincidencia visual: «${term}» aparece ${termHits} ${termHits === 1 ? 'vez' : 'veces'} en el texto. El analizador no expone la posición de cada detección.`
                : `«${term}» no aparece literalmente: el análisis lo infirió a partir de su taxonomía.`
              : 'Elegí un término a la derecha. El resaltado es una coincidencia visual de texto, no la posición que usó el analizador.'}
        </p>

        <ul className="mt-4 space-y-2 text-sm leading-6 text-text-default">
          {SOURCE_LINES.map((line) => (
            <li key={line} className={line.startsWith('•') ? 'pl-1' : 'mb-3'}>
              <Highlighted text={line} patterns={patterns} strong={mode === 'evidence'} />
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-5">
        {mode === 'evidence' ? (
          <div className="rounded-card border border-border-default bg-surface p-5 md:p-6">
            <h4 className="flex items-center gap-2 font-semibold text-text-strong">
              <Quote className="size-4 text-accent" aria-hidden /> Usado en el paso 5
            </h4>
            <p className="mt-2 text-xs leading-5 text-text-subtle">
              Anclajes reales: cada fragmento fue citado textualmente al evaluar requisitos. «Revisado» indica un requisito que quedó sin conclusión.
            </p>
            <ul className="mt-4 space-y-2">
              {ANCHORS.map((item) => {
                const active = anchor === item.id || pinned === item.id;
                return (
                  <li key={item.id} className={cx('rounded-control border transition', active ? 'border-accent bg-accent-soft' : 'border-border-default hover:border-border-strong')}>
                    <button
                      type="button"
                      aria-pressed={pinned === item.id}
                      onClick={() => setPinned(pinned === item.id ? null : item.id)}
                      onMouseEnter={() => setAnchor(item.id)}
                      onMouseLeave={() => setAnchor(null)}
                      className="block w-full rounded-control p-3 text-left text-sm leading-6 text-text-default"
                    >
                      {item.excerpt}
                    </button>
                    <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                      {item.requirements.map((requirement) => (
                        <button
                          key={requirement.n}
                          type="button"
                          onClick={() => goTo('objetivo', { requirementIndex: requirement.n - 1, excerpt: item.excerpt })}
                          className={cx(
                            'link-arrow inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs font-semibold transition hover:-translate-y-px',
                            requirement.supported ? 'bg-accent-tint text-accent' : 'border border-border-strong text-text-muted'
                          )}
                        >
                          Requisito {requirement.n}
                          {requirement.supported ? '' : ' · revisado'}
                          <ArrowUpRight className="size-3" aria-hidden />
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div className="rounded-card border border-border-default bg-surface p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-2 font-semibold text-text-strong">
              <Sparkles className="size-4 text-accent" aria-hidden /> Interpretación asistida
            </h4>
            <Pill tone="warning">Análisis parcial · {formatDay(analysis.analyzedOn)}</Pill>
          </div>
          <p className="mt-3 text-sm leading-6 text-text-muted">
            <strong className="font-semibold text-text-strong">Parcial</strong> no es un error: Scope solo declara un análisis completo
            cuando la asignación de áreas es confiable. Un texto breve y sin secciones curriculares, como este, nunca se declara
            completo. Los resultados se conservan con sus advertencias.
          </p>
          {mode === 'terms' ? (
            <div className="mt-5 space-y-5" onMouseLeave={() => setTerm(null)}>
              <ChipGroup title="Áreas" items={analysis.areas} active={term} onPick={setTerm} />
              <ChipGroup title="Habilidades" items={analysis.skills} active={term} onPick={setTerm} />
              <ChipGroup title="Conceptos" items={analysis.concepts} active={term} onPick={setTerm} />
            </div>
          ) : (
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
              {(
                [
                  ['Áreas', analysis.areas],
                  ['Habilidades', analysis.skills],
                  ['Conceptos', analysis.concepts]
                ] as const
              ).map(([label, items]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold tracking-wider text-text-subtle uppercase">{label}</dt>
                  <dd className="mt-1 text-text-strong">{items.join(' · ')}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-6 rounded-control border border-status-warning/30 bg-status-warning-soft p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-status-warning">
              <TriangleAlert className="size-4" aria-hidden /> Indicadores declarados por el propio análisis
            </p>
            <ul className="mt-2 space-y-1 text-sm text-status-warning">
              {analysis.qualityFlags.map((flag) => (
                <li key={flag}>· {QUALITY[flag] ?? flag}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
