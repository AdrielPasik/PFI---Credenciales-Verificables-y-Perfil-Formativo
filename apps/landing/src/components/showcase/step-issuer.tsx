'use client';

import { Fingerprint, Link2, PenLine, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { AppBar, BrowserFrame } from '@/components/showcase/frames';
import { Pill, cx, formatDay, shortHash } from '@/components/ui';
import data from '@/data/landing-data.json';

const credential = data.featuredCredential;
const verification = data.historicalVerification;
const outcomes = credential.credentialSubject.learningOutcomes.filter((line) => line.startsWith('•')).map((line) => line.replace(/^•\s*/, ''));

// Campo visible -> clave de la proyección canon_v2 (null: no entra en el hash).
const FIELDS: { label: string; value: string; canon: string | null }[] = [
  { label: 'Tipo de credencial', value: 'Curso', canon: 'type' },
  { label: 'Título', value: credential.title, canon: 'title' },
  { label: 'Institución emisora', value: credential.issuerName, canon: 'credential_subject.institution_name' },
  { label: 'DID del emisor', value: verification.proof.verificationMethod.split('#')[0], canon: 'issuer_did' },
  { label: 'Titular', value: `${data.holder.name} · did:web:…:users:…`, canon: 'subject_did' },
  { label: 'Horas oficiales', value: `${credential.hours} horas`, canon: 'hours' },
  { label: 'Finalización', value: credential.credentialSubject.completionDate, canon: 'credential_subject.completion_date' },
  { label: 'Descripción', value: credential.description, canon: 'description' },
  { label: 'Modalidad', value: credential.credentialSubject.modality, canon: null },
  { label: 'Contenidos declarados', value: outcomes.join(' · '), canon: null }
];

const CANON_KEYS = [
  'credential_id',
  'credential_subject.academic_period',
  'credential_subject.achievement_name',
  'credential_subject.competencies',
  'credential_subject.completion_date',
  'credential_subject.grade',
  'credential_subject.institution_name',
  'credential_subject.skills',
  'description',
  'hours',
  'issued_at',
  'issuer_did',
  'schema_version',
  'subject_did',
  'title',
  'type'
];

export function StepIssuer() {
  const [focused, setFocused] = useState<number | null>(null);
  const focus = focused === null ? null : FIELDS[focused];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <BrowserFrame url="scopeedu.technology/issuer/credentials/…">
        <AppBar context="Portal del emisor · Plataforma de Cursos Demo" right={<Pill tone="inverse">Emitida</Pill>} />
        <div className="p-5 md:p-7">
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">Registro del logro</p>
          <h4 className="mt-1 text-xl font-semibold text-text-strong">{credential.title}</h4>
          <p className="mt-1 text-sm text-text-muted">Pasá el cursor o enfocá un campo para ver si forma parte de lo que se firma.</p>
          <dl className="mt-5 divide-y divide-border-default overflow-hidden rounded-card border border-border-default bg-surface">
            {FIELDS.map((field, index) => (
              <div
                key={field.label}
                tabIndex={0}
                onMouseEnter={() => setFocused(index)}
                onFocus={() => setFocused(index)}
                onMouseLeave={() => setFocused(null)}
                onBlur={() => setFocused(null)}
                className={cx(
                  'grid cursor-default gap-1 px-4 py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-start sm:gap-4',
                  focused === index && (field.canon ? 'bg-accent-soft' : 'bg-status-draft-soft')
                )}
              >
                <dt className="text-xs font-semibold text-text-subtle">{field.label}</dt>
                <dd className="line-clamp-3 text-sm text-text-strong">{field.value}</dd>
                <span className={cx('text-[0.7rem] font-semibold whitespace-nowrap', field.canon ? 'text-accent' : 'text-text-subtle')}>
                  {field.canon ? 'En el hash' : 'Fuera del hash'}
                </span>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Fingerprint, label: 'Huella canon_v2', value: shortHash(verification.canonicalHash) },
              { icon: PenLine, label: 'Firma scope-proof-v1', value: shortHash(verification.proof.proofValue) },
              { icon: Link2, label: `Base Sepolia · ${formatDay(verification.chain.registeredAt)}`, value: shortHash(verification.chain.txHash) }
            ].map((item) => (
              <div key={item.label} className="rounded-control border border-border-default bg-surface p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-text-subtle">
                  <item.icon className="size-3.5 text-accent" aria-hidden /> {item.label}
                </p>
                <p className="mono mt-1.5 text-text-strong">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </BrowserFrame>

      <aside aria-label="Proyección canónica" className="rounded-card border border-border-default bg-inverse p-5 text-white shadow-card">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="size-4 text-teal-100" aria-hidden /> Qué se firma: canon_v2
        </p>
        <p className="mt-2 text-xs leading-5 text-brand-100/75">
          Claves ordenadas, texto normalizado y SHA-256. Cambiar cualquiera de estos campos cambia la huella.
        </p>
        <ul className="mt-4 space-y-1 font-mono text-[0.72rem]">
          {CANON_KEYS.map((key) => (
            <li
              key={key}
              className={cx(
                'rounded px-2 py-1 transition',
                focus?.canon === key ? 'bg-teal-100/90 text-brand-900' : 'text-brand-100/80'
              )}
            >
              {key}
            </li>
          ))}
        </ul>
        <p className={cx('mt-4 rounded-control border px-3 py-2 text-xs leading-5 transition', focus && !focus.canon ? 'border-teal-100 bg-white/10 text-white' : 'border-white/15 text-brand-100/70')}>
          Fuera del hash: la modalidad, los contenidos declarados y el análisis semántico. Pueden mostrarse, pero no forman parte de lo firmado.
        </p>
      </aside>
    </div>
  );
}
