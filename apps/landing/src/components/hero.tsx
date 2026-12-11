import { ArrowRight, BadgeCheck, Fingerprint, Target } from 'lucide-react';

import { HeroStage } from '@/components/hero-stage';
import { formatDay, shortHash } from '@/components/ui';
import data from '@/data/landing-data.json';
import { asset } from '@/lib/asset';

const credential = data.featuredCredential;
const verification = data.historicalVerification;
const summary = data.reasoning.stateSummary;
const evidenceCredentials = new Set(data.reasoning.results.flatMap((result) => result.evidence.map((evidence) => evidence.credentialTitle))).size;

/** Dos credenciales reales de la wallet que también aportaron evidencia al objetivo. */
const BEHIND = ['Ingeniería de Datos I', 'Análisis de datos con Python para negocios']
  .map((title) => data.wallet.find((item) => item.title === title))
  .filter((item): item is (typeof data.wallet)[number] => Boolean(item));

const TYPE_LABEL: Record<string, string> = { course: 'Curso', academic_subject: 'Materia' };

const d = (value: number) => ({ '--d': value }) as React.CSSProperties;

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero on-dark ambient-surface pt-24 pb-20 md:pt-32 md:pb-28">
      <div className="ambient-light" aria-hidden />
      <div className="hero-horizon" aria-hidden />

      <div className="section-shell grid items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10">
        <div>
          {/* Marca: el logo original es el protagonista; la ficha del proyecto lo acompaña. */}
          <div className="flex items-center gap-5 sm:gap-8">
            <div className="logo-rise relative shrink-0">
              <span aria-hidden className="logo-halo absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.42),transparent_68%)] blur-2xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset('/brand/scope-logo-invertido-640.webp')}
                alt="Scope"
                width={640}
                height={640}
                fetchPriority="high"
                className="relative size-36 object-contain drop-shadow-[0_18px_40px_rgba(8,47,73,0.55)] sm:size-48 lg:size-60"
              />
            </div>
            <div className="hero-in" style={d(2)}>
              <span aria-hidden className="mb-3 block h-px w-14 bg-gradient-to-r from-teal-100 to-transparent" />
              <p className="text-xs leading-6 font-semibold tracking-[0.18em] text-teal-100 uppercase">
                Proyecto Final
                <br />
                Ingeniería Informática
                <br />
                UADE · 2026
              </p>
            </div>
          </div>

          <h1 id="hero-title" className="display-title mt-9 text-[2.55rem] text-white sm:text-6xl lg:text-[4.25rem]">
            <span className="line-mask">
              <span style={d(1)}>Credenciales verificables.</span>
            </span>{' '}
            <span className="line-mask">
              <span style={d(2)} className="bg-gradient-to-r from-teal-100 to-[#6fc3cb] bg-clip-text text-transparent">
                Trayectorias que se entienden.
              </span>
            </span>
          </h1>
          <p className="hero-in mt-7 max-w-xl text-lg leading-8 text-brand-100/90" style={d(4)}>
            Scope reúne <span className="em">formación académica y complementaria</span> en credenciales verificables, interpreta
            qué respalda cada una y la contrasta, <span className="em">requisito por requisito</span>, con búsquedas laborales,
            becas o admisiones. <span className="em-mark">Cuando la evidencia no alcanza, lo dice.</span>
          </p>
          <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={d(5)}>
            <a
              href="#recorrido"
              className="cta-arrow press inline-flex h-12 items-center gap-2 rounded-control bg-white px-6 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-100"
            >
              Recorrer Scope <ArrowRight className="size-4" aria-hidden />
            </a>
            <a
              href="#proyecto"
              className="press inline-flex h-12 items-center rounded-control border border-white/30 px-6 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/10"
            >
              Sobre el proyecto
            </a>
          </div>
          <dl style={d(6)} className="hero-in mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
            {[
              ['Prototipo', 'funcional y desplegado'],
              ['Calificación', '9 (nueve)'],
              ['Autor', 'Adriel Pasik']
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[0.68rem] font-semibold tracking-wider text-teal-100/80 uppercase">{label}</dt>
                <dd className="mt-1 text-sm font-medium text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/*
          Escenario: la credencial del recorrido al frente, otras dos credenciales reales de la
          wallet detrás, y el hilo de evidencia que las lleva hasta el objetivo analizado.
        */}
        <HeroStage>
          <div className="relative pt-[7.75rem] pb-44">
            {BEHIND.map((item, index) => (
              <div
                key={item.title}
                className={`stack-card depth-${index + 1} absolute rounded-card border border-white/12 bg-[#13294a] px-5 pt-3.5 pb-10 text-white shadow-[0_20px_40px_-24px_rgba(0,0,0,0.6)] ${index === 0 ? 'inset-x-10 sm:inset-x-14' : 'inset-x-5 sm:inset-x-8'}`}
                style={{ top: index === 0 ? '0' : '3.9rem', '--r': index === 0 ? '-2.5deg' : '1.5deg', ...d(3 + index) } as React.CSSProperties}
              >
                <p className="text-[0.68rem] font-semibold tracking-wider text-teal-100/80 uppercase">{TYPE_LABEL[item.type] ?? 'Credencial'}</p>
                <p className="mt-0.5 truncate text-sm font-semibold">
                  {item.title} <span className="font-normal text-brand-100/60">· {item.issuerName}</span>
                </p>
              </div>
            ))}

            <div className="stack-front depth-3 relative z-10 rounded-card border border-border-default bg-surface p-6 shadow-[0_30px_60px_-20px_rgba(2,12,27,0.6)]" style={d(5)}>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-status-valid-soft px-2.5 py-1 text-xs font-semibold text-status-valid">
                  <BadgeCheck className="size-3.5" /> Emitida
                </span>
                <span className="text-xs text-text-subtle">Curso · {credential.hours} horas</span>
              </div>
              <p className="mt-5 text-xl font-semibold tracking-tight text-text-strong">{credential.title}</p>
              <p className="mt-1 text-sm text-text-muted">
                {credential.issuerName} · {formatDay(credential.issuedAt)}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-1.5">
                {credential.semanticAnalysis.skills.map((skill) => (
                  <span key={skill} className="rounded-pill border border-accent-tint bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                    {skill}
                  </span>
                ))}
                <span className="text-[0.68rem] text-text-subtle">inferidas por el análisis</span>
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-control bg-surface-muted px-3 py-2.5">
                <Fingerprint className="size-4 shrink-0 text-accent" />
                <span className="mono truncate text-text-default">{shortHash(verification.canonicalHash, 14, 10)}</span>
              </div>
            </div>

            {/* Hilo de evidencia: de la credencial al objetivo. */}
            <svg className="hero-thread depth-2 absolute right-[20%] bottom-[6.6rem] h-[4.4rem] w-[30%]" viewBox="0 0 200 120" preserveAspectRatio="none" fill="none">
              <path className="thread-path" pathLength={1} d="M10 0 C 10 70, 190 50, 190 120" />
              <circle className="thread-node" cx="10" cy="0" r="4" />
            </svg>

            <div className="goal-chip depth-4 absolute right-0 bottom-0 z-10 w-[17.5rem] max-w-[calc(100%-1rem)] rounded-card border border-white/15 bg-inverse/90 p-4 text-white shadow-lg backdrop-blur" style={d(8)}>
              <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-wider text-teal-100 uppercase">
                <Target className="size-3.5" /> Objetivo laboral
              </p>
              <p className="mt-1.5 font-semibold">{data.objective.title}</p>
              <p className="mt-1 text-xs leading-5 text-brand-100/80">
                {summary.supportedCount} de {data.reasoning.results.length} requisitos respaldados · evidencia de {evidenceCredentials} credenciales
              </p>
            </div>

            <div className="verify-chip depth-1 absolute bottom-0 left-0 z-10 hidden w-52 rounded-card border border-white/15 bg-inverse/90 p-3.5 text-white shadow-lg backdrop-blur sm:block" style={d(7)}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <BadgeCheck className="size-4 text-teal-100" /> Firma verificada
              </p>
              <p className="mt-1 text-xs leading-5 text-brand-100/75">Registro en Base Sepolia observado el {formatDay(verification.observedAt)}.</p>
            </div>
          </div>
        </HeroStage>
      </div>
    </section>
  );
}
