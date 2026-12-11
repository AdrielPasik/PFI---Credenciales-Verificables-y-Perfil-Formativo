import { ArrowRight, CornerDownLeft, FileQuestion, FileText, Route, ShieldQuestion, Target } from 'lucide-react';

import { SectionHeading } from '@/components/ui';

const QUESTIONS = [
  {
    icon: ShieldQuestion,
    tone: 'bg-status-warning-soft text-status-warning',
    title: '¿Es auténtica?',
    text: 'Quién la emitió, si cambió, si sigue vigente. Con un PDF o una captura, comprobarlo suele exigir contactar a la institución.',
    visual: 'auth'
  },
  {
    icon: FileQuestion,
    tone: 'bg-status-evidence-soft text-status-evidence',
    title: '¿Qué representa?',
    text: 'El nombre de una materia o un curso no dice qué conocimientos contiene. Entenderlo exige leer programas y certificados uno por uno.',
    visual: 'meaning'
  },
  {
    icon: Target,
    tone: 'bg-accent-soft text-accent',
    title: '¿Cómo se relaciona con una oportunidad?',
    text: 'Contrastar toda la trayectoria con lo que pide una búsqueda, una beca o una admisión sigue siendo trabajo manual.',
    visual: 'goal'
  }
] as const;

const FLOW = [
  ['Evidencia verificable', 'Credenciales firmadas por su emisor, con integridad comprobable.'],
  ['Interpretación asistida', 'Áreas, habilidades y conceptos, sin perder la evidencia que los respalda.'],
  ['Perfil formativo', 'Formación académica y complementaria integrada, con su procedencia.'],
  ['Frente al objetivo', 'Requisito por requisito: qué se sostiene, qué es parcial y qué no alcanza.']
] as const;

function Visual({ kind }: { kind: (typeof QUESTIONS)[number]['visual'] }) {
  if (kind === 'auth') {
    return (
      <div className="flex items-center gap-3">
        <FileText className="size-7 shrink-0 text-text-subtle" />
        <div className="flex-1 space-y-2">
          <div className="h-2.5 w-2/3 rounded-pill bg-border-strong" />
          <div className="h-2 w-1/2 rounded-pill bg-border-default" />
        </div>
        <span className="shrink-0 rounded-pill bg-status-warning-soft px-2.5 py-1 text-xs font-medium text-status-warning">Sin comprobar</span>
      </div>
    );
  }
  if (kind === 'meaning') {
    return (
      <>
        <p className="text-sm font-semibold text-text-strong">Ingeniería de Datos I</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {['¿SQL?', '¿Modelado?', '¿ETL?'].map((label) => (
            <span key={label} className="rounded-pill border border-border-default bg-surface px-2.5 py-1 text-xs text-text-subtle">
              {label}
            </span>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {['Búsqueda laboral', 'Beca', 'Admisión', 'Equivalencia'].map((label) => (
        <span key={label} className="rounded-pill border border-border-default bg-surface px-2.5 py-1 text-xs text-text-default">
          {label}
        </span>
      ))}
    </div>
  );
}

export function Problem() {
  return (
    <section id="problema" aria-labelledby="problema-title" className="py-24 md:py-32">
      <div className="section-shell">
        <SectionHeading
          id="problema-title"
          eyebrow="El problema"
          title="Una credencial auténtica no es necesariamente comprensible"
          lead="Títulos, materias, cursos y certificaciones quedan repartidos entre instituciones y plataformas. Frente a una oportunidad concreta aparecen tres preguntas que hoy se responden a mano."
        />

        <ol className="mt-14 grid gap-5 lg:grid-cols-3">
          {QUESTIONS.map((question, index) => (
            <li
              key={question.title}
              style={{ '--d': index } as React.CSSProperties}
              className={
                index === 2
                  ? 'reveal lift flex flex-col rounded-dialog border border-accent bg-surface p-7 shadow-card md:p-8'
                  : 'reveal lift flex flex-col rounded-dialog border border-border-default bg-surface p-7 shadow-card md:p-8'
              }
            >
              <div className="flex items-center justify-between">
                <span className={`grid size-11 place-items-center rounded-control ${question.tone}`}>
                  <question.icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-text-subtle">0{index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-text-strong md:text-2xl">{question.title}</h3>
              <p className="mt-3 flex-1 leading-7 text-text-muted">{question.text}</p>
              <div aria-hidden className="mt-7 rounded-card border border-dashed border-border-strong bg-surface-muted p-4">
                <Visual kind={question.visual} />
              </div>
            </li>
          ))}
        </ol>

        <div className="reveal mt-6 overflow-hidden rounded-dialog bg-inverse text-white shadow-card">
          <div className="flex flex-col gap-2 p-7 pb-0 md:p-9 md:pb-0">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-teal-100 uppercase">
              <Route className="size-4" aria-hidden /> La propuesta de Scope
            </p>
            <p className="text-2xl font-semibold tracking-tight md:text-3xl">De credenciales verificables a una trayectoria interpretable</p>
          </div>
          <ol className="grid gap-3 p-7 sm:grid-cols-2 md:p-9 lg:grid-cols-4 lg:gap-0">
            {FLOW.map(([title, text], index) => (
              <li key={title} style={{ '--d': index + 2 } as React.CSSProperties} className="reveal relative rounded-card border border-white/12 bg-white/[0.05] p-5 lg:mr-4 lg:last:mr-0">
                <span className="text-xs font-semibold text-teal-100">0{index + 1}</span>
                <p className="mt-2 font-semibold">{title}</p>
                <p className="mt-1.5 text-sm leading-6 text-brand-100/80">{text}</p>
                {index < FLOW.length - 1 ? (
                  <ArrowRight className="absolute top-1/2 -right-[1.05rem] hidden size-4 -translate-y-1/2 text-teal-100 lg:block" aria-hidden />
                ) : null}
              </li>
            ))}
          </ol>
          <div className="mx-7 mb-7 flex flex-col gap-3 rounded-card border border-dashed border-teal-100/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:mx-9">
            <p className="flex items-start gap-2.5 text-sm leading-6 text-brand-100/90">
              <CornerDownLeft className="mt-1 size-4 shrink-0 text-teal-100" aria-hidden />
              <span>
                <strong className="font-semibold text-white">Retorno a la fuente:</strong> cada conclusión se puede seguir hasta la
                credencial y el fragmento que la sostienen.
              </span>
            </p>
            <a href="#recorrido-objetivo" className="cta-arrow inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-100 hover:text-white">
              Probalo en el recorrido <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
          <p className="border-t border-white/12 px-7 py-5 text-base leading-7 text-brand-100/90 md:px-9">
            <strong className="font-semibold text-white">Scope no decide ni certifica competencias:</strong> muestra qué puede
            sostenerse desde la evidencia disponible, y lo dice cuando no alcanza.
          </p>
        </div>

        <div className="reveal mt-6 grid gap-5 rounded-dialog border border-border-default bg-surface p-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-9">
          <div>
            <p className="text-xs font-semibold tracking-wider text-accent uppercase">Más allá de las palabras clave</p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight text-text-strong md:text-2xl">No es reescribir el CV para cada búsqueda</h3>
          </div>
          <div className="space-y-3 leading-7 text-text-muted">
            <p>
              Adaptar un currículum o repetir los términos de un aviso puede ayudar a que se lea, pero no muestra qué respalda
              la formación. Scope interpreta el contenido de cada credencial y relaciona cada requisito con evidencia
              verificable que se puede localizar en su fuente.
            </p>
            <p className="text-sm text-text-subtle">
              No genera currículums, no intenta superar filtros de selección ni evalúa candidatos: aporta evidencia para que
              una persona decida.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
