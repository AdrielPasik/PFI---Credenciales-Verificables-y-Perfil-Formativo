import { ArrowRight, BadgeCheck, Fingerprint, GraduationCap, Sparkles } from 'lucide-react';

import data from '@/data/landing-data.json';
import { formatDay, shortHash } from '@/components/ui';
import { asset } from '@/lib/asset';

const credential = data.featuredCredential;
const verification = data.historicalVerification;

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="ambient-surface pt-28 pb-28 md:pt-36 md:pb-36">
      <div className="ambient-light" aria-hidden />
      <div className="section-shell grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div>
          <div className="hero-in flex items-center gap-5 sm:gap-7" style={{ '--d': 0 } as React.CSSProperties}>
            <div className="relative shrink-0">
              <span aria-hidden className="logo-halo absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.45),transparent_68%)] blur-2xl" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/brand/scope-logo-invertido-640.webp")}
                alt="Scope"
                width={640}
                height={640}
                fetchPriority="high"
                className="relative size-36 object-contain drop-shadow-[0_18px_40px_rgba(8,47,73,0.55)] sm:size-44 lg:size-56"
              />
            </div>
            <p className="border-l border-white/20 pl-5 text-xs leading-6 font-semibold tracking-[0.18em] text-teal-100 uppercase sm:pl-7">
              Proyecto Final
              <br />
              Ingeniería Informática
              <br />
              UADE · 2026
            </p>
          </div>
          <h1 id="hero-title" className="hero-in display-title mt-8 text-[2.5rem] text-white sm:text-6xl lg:text-[4.2rem]" style={{ '--d': 1 } as React.CSSProperties}>
            Credenciales verificables.{' '}
            <span className="bg-gradient-to-r from-teal-100 to-[#6fc3cb] bg-clip-text text-transparent">Trayectorias que se entienden.</span>
          </h1>
          <p className="hero-in mt-6 max-w-xl text-lg leading-8 text-brand-100/85" style={{ '--d': 2 } as React.CSSProperties}>
            Scope reúne formación académica y complementaria en credenciales verificables, interpreta qué respalda cada una
            y la contrasta, requisito por requisito, con búsquedas laborales, becas o admisiones. Cuando la evidencia no
            alcanza, lo dice.
          </p>
          <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={{ '--d': 3 } as React.CSSProperties}>
            <a
              href="#recorrido"
              className="cta-arrow inline-flex h-12 items-center gap-2 rounded-control bg-white px-6 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-100"
            >
              Recorrer Scope <ArrowRight className="size-4" aria-hidden />
            </a>
            <a
              href="#proyecto"
              className="inline-flex h-12 items-center rounded-control border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sobre el proyecto
            </a>
          </div>
          <dl style={{ '--d': 4 } as React.CSSProperties} className="hero-in mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/15 pt-6">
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

        {/* Composición de piezas reales del producto (datos de la demostración). */}
        <div className="hero-in relative mx-auto w-full max-w-md pt-12 pb-24 lg:max-w-none" style={{ '--d': 2 } as React.CSSProperties} aria-hidden>
          <div className="float-a relative rounded-card border border-border-default bg-surface p-6 shadow-lg">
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
              <span className="mono text-text-default">{shortHash(verification.canonicalHash, 14, 10)}</span>
            </div>
          </div>

          <div className="float-b absolute bottom-0 left-0 w-60 rounded-card border border-white/15 bg-inverse/95 p-4 text-white shadow-lg backdrop-blur sm:-left-10">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <BadgeCheck className="size-4 text-teal-100" /> Credencial verificada
            </p>
            <p className="mt-1.5 text-xs leading-5 text-brand-100/80">
              Firma del emisor y registro en Base Sepolia, observados el {formatDay(verification.observedAt)}.
            </p>
          </div>

          <div className="absolute top-0 right-0 flex items-center gap-3 rounded-card border border-border-default bg-surface px-4 py-3 shadow-md sm:-right-8">
            <span className="grid size-9 place-items-center rounded-control bg-accent-soft text-accent">
              <GraduationCap className="size-4" />
            </span>
            <span className="text-xs leading-5 text-text-muted">
              <strong className="block text-sm text-text-strong">{data.profile.credentialsCount} credenciales</strong>
              {data.profile.totalOfficialHours} h oficiales · {data.profile.areas.length} áreas
            </span>
          </div>

          <div className="absolute right-0 bottom-6 hidden items-center gap-2 rounded-pill border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white backdrop-blur sm:flex">
            <Sparkles className="size-3.5 text-teal-100" /> {data.objective.title}: {data.reasoning.stateSummary.supportedCount} de {data.reasoning.results.length} requisitos respaldados
          </div>
        </div>
      </div>
    </section>
  );
}
