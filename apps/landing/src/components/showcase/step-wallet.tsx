'use client';

import { BadgeCheck, Compass, Globe, Smartphone } from 'lucide-react';
import { useState } from 'react';

import { AppBar, BrowserFrame, PhoneFrame } from '@/components/showcase/frames';
import { cx, formatDay } from '@/components/ui';
import data from '@/data/landing-data.json';

const TYPE_LABEL: Record<string, string> = { course: 'Curso', academic_subject: 'Asignatura académica' };
const focusTitle = data.featuredCredential.title;
const summary = data.reasoning.stateSummary;

function Metrics({ compact = false }: { compact?: boolean }) {
  const items = [
    [String(data.profile.credentialsCount), 'credenciales'],
    [`${data.profile.totalOfficialHours} h`, 'oficiales'],
    [String(data.profile.areas.length), 'áreas']
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map(([value, label]) => (
        <div key={label} className="min-w-0 rounded-control border border-white/15 bg-white/[0.07] px-2.5 py-2.5 sm:px-3">
          <p className={cx('font-bold text-white tabular-nums', compact ? 'text-lg' : 'text-2xl')}>{value}</p>
          <p className="truncate text-[0.7rem] text-brand-100/80">{label}</p>
        </div>
      ))}
    </div>
  );
}

function ObjectiveCard() {
  return (
    <div className="rounded-card border border-border-default bg-surface p-4 shadow-card">
      <p className="text-[0.68rem] font-semibold tracking-wider text-accent uppercase">Objetivo reciente</p>
      <p className="mt-1 font-semibold text-text-strong">{data.objective.title}</p>
      <p className="text-xs text-text-subtle">Búsqueda laboral · analizado el {formatDay(data.reasoning.analyzedOn)}</p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-default">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-status-valid" />{summary.supportedCount} respaldados</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-border-strong" />{summary.notAssessableCount} no evaluable</span>
      </div>
    </div>
  );
}

function CredentialRow({ title, type, issuerName, issuedOn }: (typeof data.wallet)[number]) {
  const inFocus = title === focusTitle;
  return (
    <li className={cx('flex items-center gap-3 rounded-control border bg-surface px-3 py-2.5', inFocus ? 'border-accent ring-2 ring-accent-tint' : 'border-border-default')}>
      <span className={cx('w-1 self-stretch rounded-full', issuerName.includes('UADE') ? 'bg-status-issued' : 'bg-accent-solid')} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-text-strong">{title}</span>
        <span className="block truncate text-xs text-text-subtle">
          {TYPE_LABEL[type]} · {issuerName} · {formatDay(issuedOn)}
        </span>
      </span>
      {inFocus ? <span className="rounded-pill bg-accent-soft px-2 py-0.5 text-[0.65rem] font-semibold text-accent">En foco</span> : <BadgeCheck className="size-4 shrink-0 text-status-valid" aria-label="Emitida" />}
    </li>
  );
}

export function StepWallet() {
  const [mode, setMode] = useState<'web' | 'app'>('web');

  return (
    <div>
      <div role="radiogroup" aria-label="Superficie del titular" className="mb-5 inline-flex rounded-control border border-border-default bg-surface p-1">
        {[
          ['web', 'Wallet web', Globe],
          ['app', 'App móvil', Smartphone]
        ].map(([value, label, Icon]) => {
          const IconComponent = Icon as typeof Globe;
          return (
            <button
              key={value as string}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => setMode(value as 'web' | 'app')}
              className={cx('inline-flex items-center gap-2 rounded-[0.55rem] px-4 py-2 text-sm font-semibold transition', mode === value ? 'bg-primary text-on-primary' : 'text-text-muted hover:text-text-strong')}
            >
              <IconComponent className="size-4" aria-hidden /> {label as string}
            </button>
          );
        })}
      </div>

      {mode === 'web' ? (
        <BrowserFrame url="scopeedu.technology/wallet">
          <AppBar context="Espacio personal" right={<span className="text-xs text-brand-100/85">{data.holder.name}</span>} />
          <div className="ambient-surface px-5 pt-7 pb-14 md:px-8">
            <div className="ambient-light" aria-hidden />
            <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-teal-100 uppercase">Mi perfil formativo</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white">Hola, Adriel</p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-100/85">{data.profile.narrative}</p>
            <div className="mt-5 max-w-md">
              <Metrics />
            </div>
          </div>
          <div className="-mt-8 grid grid-cols-[minmax(0,1fr)] gap-5 px-4 pb-6 sm:px-5 md:grid-cols-[minmax(0,1fr)_17rem] md:px-8">
            <section className="relative rounded-card border border-border-default bg-surface p-4 shadow-card">
              <p className="text-[0.68rem] font-semibold tracking-wider text-accent uppercase">Base de evidencia</p>
              <p className="font-semibold text-text-strong">Tus credenciales</p>
              <p className="text-xs text-text-subtle">{data.wallet.length} emitidas · 0 revocadas · {data.wallet.length} con análisis</p>
              <ul className="mt-3 space-y-2">
                {data.wallet.map((item) => (
                  <CredentialRow key={item.title} {...item} />
                ))}
              </ul>
            </section>
            <div className="relative space-y-4">
              <ObjectiveCard />
              <div className="rounded-card border border-border-default bg-surface p-4">
                <p className="text-[0.68rem] font-semibold tracking-wider text-accent uppercase">Áreas principales</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.profile.areas.map((area) => (
                    <span key={area.label} className="rounded-pill border border-border-default bg-surface-muted px-2 py-1 text-xs text-text-strong">
                      {area.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </BrowserFrame>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 md:grid-cols-[19rem_minmax(0,1fr)]">
          <PhoneFrame>
            <div className="ambient-surface rounded-b-[1.4rem] px-4 pt-4 pb-12">
              <div className="ambient-light" aria-hidden />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  <span className="size-4 rounded-[5px] bg-gradient-to-br from-accent-solid to-teal-100" /> Scope
                </span>
                <span className="grid size-7 place-items-center rounded-full border border-white/25 bg-white/10 text-[0.6rem] font-semibold text-white">AP</span>
              </div>
              <p className="mt-4 text-[0.6rem] font-semibold tracking-[0.14em] text-teal-100 uppercase">Mi perfil formativo</p>
              <p className="text-2xl font-bold text-white">Hola, Adriel</p>
              <div className="mt-3">
                <Metrics compact />
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                <span className="flex h-9 items-center justify-center gap-1.5 rounded-control border border-[#9fd0d6] bg-[#24727e] text-xs font-semibold text-white">
                  <Compass className="size-3.5" aria-hidden /> Analizar un objetivo
                </span>
                <span className="flex h-9 items-center rounded-control border border-white/30 px-3 text-xs font-semibold text-white">Compartir</span>
              </div>
            </div>
            <div className="-mt-8 space-y-3 px-3 pb-4">
              <ObjectiveCard />
              <ul className="space-y-2">
                {data.wallet.slice(2, 5).map((item) => (
                  <CredentialRow key={item.title} {...item} />
                ))}
              </ul>
            </div>
          </PhoneFrame>
          <div className="space-y-3 text-sm leading-6 text-text-default">
            <p className="text-base font-semibold text-text-strong">La misma wallet, como app nativa</p>
            <p>
              El titular también usa una app móvil construida con React Native y Expo, con modo claro, oscuro y según el
              sistema. Esta vista recrea su pantalla de inicio a partir de sus componentes reales, con los datos de la
              misma cuenta.
            </p>
            <p className="text-text-muted">El emisor y el verificador trabajan en la web: la app móvil es solo para el titular.</p>
          </div>
        </div>
      )}
    </div>
  );
}
