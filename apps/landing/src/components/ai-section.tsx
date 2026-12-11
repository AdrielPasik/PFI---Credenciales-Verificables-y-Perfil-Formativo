import { Ban, BrainCircuit, Cog, Gauge } from 'lucide-react';

import { SectionHeading } from '@/components/ui';

const LAYERS = [
  {
    icon: Cog,
    name: 'Análisis semántico determinista',
    text: 'Normaliza el texto o el PDF de cada credencial, detecta secciones y aplica taxonomías y reglas versionadas para identificar áreas, habilidades y conceptos. No delega esa clasificación en un modelo generativo.',
    detail: 'Mismo insumo, mismo resultado. Declara su propia calidad.'
  },
  {
    icon: Gauge,
    name: 'Embeddings locales para áreas',
    text: 'Un modelo E5 que corre dentro del servicio puede reordenar las áreas candidatas combinando señal léxica y semántica. Se activa por entorno, no envía texto a proveedores externos y no usa búsqueda vectorial.',
    detail: 'Evaluación offline: 66,7 % de acierto Top-1 frente a 59,0 % de la línea base, sobre 39 casos reservados.'
  },
  {
    icon: BrainCircuit,
    name: 'Razonamiento sobre objetivos',
    text: 'Un modelo de lenguaje con salida estructurada propone requisitos a partir del aviso y razona cada uno contra la evidencia citada. El modelo no decide el estado final: lo fija una política epistémica determinista.',
    detail: 'Cada conclusión cita la evidencia. Lo que no puede sostenerse queda sin conclusión.'
  }
] as const;

const LIMITS = [
  'No certifica habilidades ni competencias profesionales.',
  'No condiciona la emisión ni la validez de una credencial.',
  'Su resultado no forma parte del hash, de la firma ni del registro en la red.',
  'El navegador nunca llama al servicio de IA: solo lo hace el backend, con un token interno de corta duración.'
];

export function AiSection() {
  return (
    <section id="inteligencia-artificial" aria-labelledby="ia-title" className="py-24 md:py-32">
      <div className="section-shell">
        <SectionHeading
          id="ia-title"
          eyebrow="Inteligencia artificial"
          title="Qué aporta la IA, y dónde termina"
          lead={
            <>
              Las reglas solas no alcanzan para leer programas heterogéneos ni avisos en lenguaje natural. Por eso Scope combina{' '}
              <span className="em">tres capas con responsabilidades distintas</span>, y controla cada una.
            </>
          }
        />
        <ol className="mt-14 grid gap-5 lg:grid-cols-3">
          {LAYERS.map((layer, index) => (
            <li key={layer.name} style={{ '--d': index } as React.CSSProperties} className="reveal lift relative flex flex-col rounded-dialog border border-border-default bg-surface p-7 shadow-card">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-control bg-accent-soft text-accent">
                  <layer.icon className="size-5" aria-hidden />
                </span>
                <span className="text-xs font-semibold tracking-wider text-text-subtle uppercase">Capa {index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-text-strong">{layer.name}</h3>
              <p className="mt-3 flex-1 leading-7 text-text-muted">{layer.text}</p>
              <p className="mt-6 border-t border-border-default pt-4 text-sm font-medium text-text-strong">{layer.detail}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-6 rounded-dialog bg-inverse p-7 text-white md:grid-cols-[16rem_minmax(0,1fr)] md:p-9">
          <p className="flex items-start gap-3 text-xl font-semibold">
            <Ban className="mt-1 size-5 shrink-0 text-teal-100" aria-hidden /> Lo que la IA de Scope no hace
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {LIMITS.map((limit) => (
              <li key={limit} className="border-l border-white/20 pl-4 text-sm leading-6 text-brand-100/85">
                {limit}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
