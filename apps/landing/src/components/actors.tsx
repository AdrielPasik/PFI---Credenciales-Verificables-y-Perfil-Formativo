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
        <ol className="actor-chain reveal relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {ACTORS.map((actor, index) => (
            <li key={actor.role} style={{ '--d': index } as React.CSSProperties} className="actor relative flex flex-col pl-16 md:pl-0">
              <div className="flex items-center gap-4">
                <span className="actor-node relative z-[1] grid size-14 shrink-0 place-items-center rounded-full border-2 border-accent-tint bg-surface text-accent shadow-card max-md:absolute max-md:top-0 max-md:left-0">
                  <actor.icon className="size-6" aria-hidden />
                </span>
                {index < ACTORS.length - 1 ? (
                  <span className="actor-verb hidden rounded-pill border border-border-default bg-canvas px-3 py-1 text-xs font-semibold text-text-default md:inline-flex">
                    {index === 0 ? 'emite y firma →' : 'decide compartir →'}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-text-strong md:mt-6">{actor.role}</h3>
              {index < ACTORS.length - 1 ? (
                <span className="mt-1 text-xs font-semibold text-accent md:hidden">{index === 0 ? 'emite y firma ↓' : 'decide compartir ↓'}</span>
              ) : null}
              <p className="mt-3 text-sm leading-6 text-text-muted">
                <span className="font-semibold text-text-default">Hoy: </span>
                {actor.pain}
              </p>
              <p className="mt-3 flex-1 leading-7 text-text-strong">
                <span className="font-semibold text-accent">Con Scope: </span>
                {actor.text}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-default pt-4">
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
