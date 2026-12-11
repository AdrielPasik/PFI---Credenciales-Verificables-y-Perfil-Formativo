import { Building2, Globe, Smartphone, UserRound, ScanSearch } from 'lucide-react';

import { SectionHeading } from '@/components/ui';

const ACTORS = [
  {
    icon: Building2,
    role: 'Institución emisora',
    pain: 'Sus certificados circulan como PDF y nadie puede comprobarlos sin contactarla.',
    text: 'Administra y emite credenciales firmadas, con su evidencia formativa, que cualquiera puede verificar.',
    surface: 'Portal web del emisor',
    surfaceIcon: Globe,
    step: '#recorrido-emision'
  },
  {
    icon: UserRound,
    role: 'Titular',
    pain: 'Su formación está repartida y le cuesta mostrar qué respalda frente a una oportunidad.',
    text: 'Integra y entiende su trayectoria, y la contrasta con los requisitos de una búsqueda, beca o admisión.',
    surface: 'Wallet web y app móvil nativa',
    surfaceIcon: Smartphone,
    step: '#recorrido-wallet'
  },
  {
    icon: ScanSearch,
    role: 'Verificador',
    pain: 'Recibe documentos que no puede validar y programas que no tiene tiempo de leer.',
    text: 'Comprueba autenticidad sin cuenta e interpreta la evidencia que el titular decide compartir, dentro de sus permisos.',
    surface: 'Verificación web pública',
    surfaceIcon: Globe,
    step: '#recorrido-verificacion'
  }
] as const;

export function Actors() {
  return (
    <section aria-labelledby="actores-title" className="pb-24 md:pb-32">
      <div className="section-shell">
        <SectionHeading
          id="actores-title"
          eyebrow="Para quién"
          title="Tres actores, una misma evidencia"
          lead={
            <>
              <span className="em">La firma prueba quién emitió y que nada cambió.</span> No prueba por sí sola la legitimidad
              académica de la institución ni las competencias de la persona.
            </>
          }
        />
        <ol className="mt-12 grid gap-px overflow-hidden rounded-dialog border border-border-default bg-border-default md:grid-cols-3">
          {ACTORS.map((actor, index) => (
            <li key={actor.role} style={{ '--d': index } as React.CSSProperties} className="reveal flex flex-col bg-surface p-7 md:p-8">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-control bg-inverse text-white">
                  <actor.icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-text-subtle">0{index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight text-text-strong">{actor.role}</h3>
              <p className="mt-3 text-sm leading-6 text-text-muted">
                <span className="font-semibold text-text-default">Hoy: </span>
                {actor.pain}
              </p>
              <p className="mt-3 flex-1 leading-7 text-text-strong">
                <span className="font-semibold text-accent">Con Scope: </span>
                {actor.text}
              </p>
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border-default pt-4">
                <span className="flex items-center gap-2 text-sm text-text-default">
                  <actor.surfaceIcon className="size-4 text-accent" aria-hidden /> {actor.surface}
                </span>
                <a href={actor.step} className="text-sm font-semibold text-link underline-offset-4 hover:underline">
                  Ver
                </a>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
