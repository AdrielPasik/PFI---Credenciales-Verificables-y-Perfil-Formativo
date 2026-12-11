import { ArrowRight } from 'lucide-react';

import { HeroStage } from '@/components/hero-stage';
import { TrajectoryFigure, TrajectoryStack } from '@/components/hero-figure';
import { asset } from '@/lib/asset';

const d = (value: number) => ({ '--d': value }) as React.CSSProperties;

/**
 * Portada. A la izquierda, la marca y la promesa; a la derecha, la trayectoria real
 * del titular como figura protagonista. De fondo, la línea ascendente con nodos
 * anillados de la presentación de defensa: la trayectoria como firma visual de Scope.
 */
export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero on-dark ambient-surface flex min-h-[min(100svh,64rem)] items-center pt-24 pb-14 lg:pt-20 lg:pb-12">
      <div className="ambient-light" aria-hidden />
      <svg className="hero-trajectory pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
        <path className="traj-line" pathLength={1} d="M-40 892 L 360 868 L 640 884 L 880 800 L 1060 826 L 1270 640 L 1480 520" />
        {[
          [360, 868],
          [640, 884],
          [880, 800],
          [1060, 826],
          [1270, 640]
        ].map(([cx, cy], index) => (
          <g key={cx} className="traj-node" style={d(index)}>
            <circle cx={cx} cy={cy} r="11" />
            <circle cx={cx} cy={cy} r="3.5" />
          </g>
        ))}
      </svg>
      <div className="hero-horizon" aria-hidden />

      <div className="section-shell relative grid w-full items-center gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
        <div>
          <div className="flex items-center gap-5 sm:gap-7">
            <div className="logo-rise relative shrink-0">
              <span aria-hidden className="logo-halo absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.42),transparent_68%)] blur-2xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset('/brand/scope-logo-invertido-640.webp')}
                alt="Scope"
                width={640}
                height={640}
                fetchPriority="high"
                className="relative size-28 object-contain drop-shadow-[0_18px_40px_rgba(8,47,73,0.55)] sm:size-36 lg:size-40"
              />
            </div>
            <div className="hero-in" style={d(2)}>
              <span aria-hidden className="mb-3 block h-px w-14 bg-gradient-to-r from-teal-100 to-transparent" />
              <p className="text-[0.7rem] leading-6 font-semibold tracking-[0.2em] text-teal-100 uppercase">
                Formación, evidencia
                <br />y contexto
              </p>
              <p className="mt-1 text-xs text-brand-100/80">Proyecto Final · Ingeniería Informática · UADE 2026</p>
            </div>
          </div>

          <h1 id="hero-title" className="display-title mt-7 text-[2.45rem] text-white sm:text-[3.4rem] lg:text-[3.65rem] xl:text-[4rem]">
            <span className="line-mask">
              <span style={d(1)}>Credenciales verificables.</span>
            </span>{' '}
            <span className="line-mask">
              <span style={d(2)}>
                Trayectorias que <span className="text-[#8fd5d9]">se entienden.</span>
              </span>
            </span>
          </h1>
          <p className="hero-in mt-5 max-w-xl text-[1.05rem] leading-7 text-brand-100/90" style={d(4)}>
            Scope reúne <span className="em">formación académica y complementaria</span> en credenciales verificables, interpreta
            qué respalda cada una y la contrasta, <span className="em">requisito por requisito</span>, con búsquedas laborales,
            becas o admisiones. <span className="em-mark">Cuando la evidencia no alcanza, lo dice.</span>
          </p>
          <div className="hero-in mt-7 flex flex-wrap items-center gap-x-5 gap-y-3" style={d(5)}>
            <a
              href="#recorrido"
              className="cta-arrow press inline-flex h-12 items-center gap-2 rounded-control bg-white px-6 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-100"
            >
              Recorrer Scope <ArrowRight className="size-4" aria-hidden />
            </a>
            <a href="#proyecto" className="link-underline text-sm font-semibold text-white">
              Sobre el proyecto
            </a>
            <span className="hidden text-xs text-brand-100/75 sm:inline">Adriel Pasik · calificación 9</span>
          </div>
          <TrajectoryStack />
        </div>

        <HeroStage>
          <TrajectoryFigure />
        </HeroStage>
      </div>
    </section>
  );
}
