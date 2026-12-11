'use client';

import { ArrowLeft, ArrowRight, Focus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

import { ShowcaseNavContext, type NavIntent } from '@/components/showcase/showcase-nav';

import { StepIssuer } from '@/components/showcase/step-issuer';
import { StepObjective } from '@/components/showcase/step-objective';
import { StepSemantic } from '@/components/showcase/step-semantic';
import { StepVerify } from '@/components/showcase/step-verify';
import { StepWallet } from '@/components/showcase/step-wallet';
import { SectionHeading, cx } from '@/components/ui';
import data from '@/data/landing-data.json';

const STEPS = [
  {
    slug: 'emision',
    label: 'Emisión',
    actor: 'Institución · web',
    title: 'La institución prepara y emite la credencial',
    happens: 'Plataforma de Cursos Demo registra el curso, su evidencia y al titular. Al emitir, Scope calcula una huella canónica del contenido, la firma con la clave del emisor y la registra en la red.',
    guarantees: 'Que el contenido firmado no cambió y que lo firmó una clave publicada por la identidad del emisor.',
    limits: 'Que la institución sea legítima o esté acreditada: eso es autoridad administrativa, no criptografía.',
    Component: StepIssuer
  },
  {
    slug: 'wallet',
    label: 'Wallet',
    actor: 'Titular · web y app',
    title: 'La credencial llega a la wallet del titular',
    happens: 'Adriel reúne credenciales de UADE y de una plataforma de cursos. Scope recompone su perfil formativo y le muestra métricas, objetivos y evidencia.',
    guarantees: 'Que cada credencial conserva su emisor, su estado y su evidencia de integridad.',
    limits: 'El perfil resume la evidencia disponible: no mide el nivel de conocimiento de la persona.',
    Component: StepWallet
  },
  {
    slug: 'verificacion',
    label: 'Verificación',
    actor: 'Verificador · web pública',
    title: 'Un tercero comprueba la credencial sin cuenta',
    happens: 'Se separan tres comprobaciones: integridad del contenido, autoría de la firma y registro en la red.',
    guarantees: 'Autoría e integridad son verificables con material público. La firma real de esta credencial se comprueba en tu navegador.',
    limits: 'Lo que ves es un registro histórico: no confirma el estado actual ni la no revocación.',
    Component: StepVerify
  },
  {
    slug: 'semantica',
    label: 'Interpretación',
    actor: 'Análisis semántico',
    title: 'Scope interpreta la evidencia formativa',
    happens: 'Un pipeline determinista de taxonomías y reglas identifica áreas, habilidades y conceptos en el texto de la credencial y declara la calidad de su propio resultado.',
    guarantees: 'Que cada interpretación conserva su procedencia y queda separada de lo que declaró la institución.',
    limits: 'El análisis no forma parte del hash ni de la firma, y no certifica habilidades.',
    Component: StepSemantic
  },
  {
    slug: 'objetivo',
    label: 'Objetivo',
    actor: 'Análisis de evidencia',
    title: 'La trayectoria frente a un objetivo concreto',
    happens: 'Acá el foco se amplía: Scope compara cada requisito confirmado del aviso con la evidencia de todas las credenciales del titular. En este análisis, las citas provienen de cuatro credenciales, una de ellas la del recorrido.',
    guarantees: 'Cada conclusión cita la evidencia concreta que la sostiene, y lo que no puede evaluarse se declara como tal.',
    limits: 'Describe respaldo formativo, no competencia profesional ni probabilidad de ser elegido. No hay puntajes.',
    Component: StepObjective
  }
] as const;

const EVIDENCE_CREDENTIALS = new Set(data.reasoning.results.flatMap((result) => result.evidence.map((evidence) => evidence.credentialTitle))).size;

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Showcase() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [intent, setIntent] = useState<NavIntent | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  const select = useCallback((index: number, { scroll = false, focus = false } = {}) => {
    setActive((current) => {
      setDirection(index >= current ? 'forward' : 'back');
      return index;
    });
    history.replaceState(null, '', `#recorrido-${STEPS[index].slug}`);
    if (focus) tabRefs.current[index]?.focus();
    if (scroll) sectionRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    const tab = tabRefs.current[index];
    const rail = tab?.parentElement;
    if (tab && rail && rail.scrollWidth > rail.clientWidth) {
      rail.scrollTo({ left: tab.offsetLeft - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const match = window.location.hash.match(/^#recorrido-(.+)$/);
      const index = STEPS.findIndex((step) => step.slug === match?.[1]);
      if (index >= 0) {
        setActive(index);
        sectionRef.current?.scrollIntoView({ block: 'start' });
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const nav = useMemo(
    () => ({
      intent,
      goTo: (slug: string, next?: NavIntent) => {
        const index = STEPS.findIndex((item) => item.slug === slug);
        if (index < 0) return;
        setIntent(next ? { ...next } : null);
        select(index, { scroll: true });
        // Lleva el foco al panel para conservar el contexto con teclado y lectores de pantalla.
        requestAnimationFrame(() => document.getElementById('recorrido-panel')?.focus({ preventScroll: true }));
      }
    }),
    [intent, select]
  );

  function onKeyDown(event: KeyboardEvent) {
    const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    select((active + delta + STEPS.length) % STEPS.length, { focus: true });
  }

  const step = STEPS[active];
  const Stage = step.Component;

  return (
    <section ref={sectionRef} id="recorrido" aria-labelledby="recorrido-title" className="scroll-mt-16 border-y border-border-default bg-surface-muted py-24 md:py-32">
      <div className="section-shell lg:!max-w-[90rem]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="recorrido-title"
            eyebrow="Recorrido interactivo"
            title="De una credencial a una trayectoria"
            lead={
              <>
                Los primeros cuatro pasos siguen <span className="em">una credencial real</span>. En el último, Scope reúne{' '}
                <span className="em-mark">la evidencia de varias credenciales</span> del titular para evaluar un objetivo laboral.
              </>
            }
          />
          <p aria-live="polite" className="flex shrink-0 items-center gap-2 self-start rounded-pill border border-accent-tint bg-surface px-3.5 py-2 text-sm text-text-default lg:self-auto">
            <Focus className="size-4 shrink-0 text-accent" aria-hidden />
            <span className="whitespace-nowrap">{active < 4 ? 'En foco:' : 'Evidencia de:'}</span>
            <strong className="font-semibold text-text-strong">{active < 4 ? data.featuredCredential.title : `${EVIDENCE_CREDENTIALS} credenciales del titular`}</strong>
          </p>
        </div>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <div className="sticky top-16 z-20 -mx-5 min-w-0 bg-surface-muted/95 px-5 py-2 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:p-0">
            <div
              role="tablist"
              aria-label="Pasos del recorrido"
              
              onKeyDown={onKeyDown}
              className="step-rail relative flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:overflow-visible"
              style={{ '--progress': active / (STEPS.length - 1) } as React.CSSProperties}
            >
              {STEPS.map((item, index) => (
                <button
                  key={item.slug}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.slug}`}
                  aria-selected={index === active}
                  aria-controls="recorrido-panel"
                  tabIndex={index === active ? 0 : -1}
                  onClick={() => {
                    setIntent(null);
                    select(index);
                  }}
                  className={cx(
                    'group flex shrink-0 items-center gap-3 rounded-control border px-3 py-2.5 text-left transition lg:w-full',
                    index === active ? 'border-accent bg-surface shadow-sm' : 'border-transparent hover:bg-surface'
                  )}
                >
                  <span
                    className={cx(
                      'grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition',
                      index === active ? 'bg-accent-solid text-white' : index < active ? 'bg-accent-tint text-accent' : 'bg-border-default text-text-muted'
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={cx('block text-sm font-semibold', index === active ? 'text-text-strong' : 'text-text-default')}>{item.label}</span>
                    <span className="hidden text-xs text-text-muted lg:block">{item.actor}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div id="recorrido-panel" role="tabpanel" tabIndex={0} aria-labelledby={`tab-${step.slug}`} className="min-w-0 rounded-card">
            <div key={step.slug} className={direction === 'forward' ? 'stage-enter' : 'stage-enter stage-back'}>
              <p className="text-sm font-semibold text-accent">
                Paso {active + 1} de {STEPS.length} · {step.actor}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-text-strong md:text-3xl">{step.title}</h3>
              <div className="mt-6">
                <ShowcaseNavContext.Provider value={nav}>
                  <Stage />
                </ShowcaseNavContext.Provider>
              </div>
              <dl className="mt-6 grid gap-px overflow-hidden rounded-card border border-border-default bg-border-default md:grid-cols-3">
                {[
                  ['Qué está pasando', step.happens],
                  ['Qué garantiza', step.guarantees],
                  ['Qué no garantiza', step.limits]
                ].map(([label, text]) => (
                  <div key={label} className="bg-surface p-5">
                    <dt className="text-xs font-semibold tracking-wider text-text-subtle uppercase">{label}</dt>
                    <dd className="mt-2 text-sm leading-6 text-text-default">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setIntent(null);
                  select(active - 1, { scroll: true });
                }}
                disabled={active === 0}
                className="inline-flex h-11 items-center gap-2 rounded-control border border-border-strong bg-surface px-4 text-sm font-semibold text-text-strong transition hover:border-border-emphasis disabled:opacity-40"
              >
                <ArrowLeft className="size-4" aria-hidden /> Anterior
              </button>
              {active < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setIntent(null);
                    select(active + 1, { scroll: true });
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-control bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
                >
                  Siguiente: {STEPS[active + 1].label} <ArrowRight className="size-4" aria-hidden />
                </button>
              ) : (
                <a
                  href="#inteligencia-artificial"
                  className="inline-flex h-11 items-center gap-2 rounded-control bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
                >
                  Cómo funciona la IA <ArrowRight className="size-4" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
