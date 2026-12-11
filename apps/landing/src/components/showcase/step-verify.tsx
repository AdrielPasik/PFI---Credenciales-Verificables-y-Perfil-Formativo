'use client';

import { BadgeCheck, CircleAlert, ExternalLink, Fingerprint, History, KeyRound, Link2, RotateCcw } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { AppBar, BrowserFrame } from '@/components/showcase/frames';
import { Pill, cx, formatDay, shortHash } from '@/components/ui';
import data from '@/data/landing-data.json';
import { demoCredential, demoIssuerJwk, demoProof } from '@/lib/demo-credential';
import { addressFromJwk, canonicalHash, recoverSigner, scopeProofV1Envelope } from '@/lib/scope-crypto';

const historical = data.historicalVerification;
const BASESCAN = 'https://sepolia.basescan.org';

function Check({ ok, icon, title, children }: { ok: boolean | null; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className={cx('rounded-card border bg-surface p-4', ok === false ? 'border-status-error/40' : 'border-border-default')}>
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-2 font-semibold text-text-strong">
          <span className="text-accent">{icon}</span> {title}
        </p>
        {ok === null ? (
          <Pill tone="draft">Histórico</Pill>
        ) : ok ? (
          <Pill tone="valid"><BadgeCheck className="size-3.5" aria-hidden /> Correcta</Pill>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-status-error-soft px-2.5 py-1 text-xs font-medium text-status-error">
            <CircleAlert className="size-3.5" aria-hidden /> No coincide
          </span>
        )}
      </div>
      <div className="mt-3 space-y-2 text-sm leading-6 text-text-default">{children}</div>
    </div>
  );
}

function RealCredential() {
  const authorship = useMemo(() => {
    const envelope = scopeProofV1Envelope(historical.proof.verificationMethod, historical.canonicalHash);
    const signer = recoverSigner(envelope, historical.proof.proofValue);
    const published = addressFromJwk(historical.issuerDidDocument.verificationMethod[0].publicKeyJwk);
    return { signer, published, ok: signer === published };
  }, []);

  return (
    <BrowserFrame url="scopeedu.technology/verify?credential=…">
      <AppBar context="Verificación pública" />
      <div className="space-y-4 p-5 md:p-7">
        <div className="rounded-card border border-accent bg-surface p-4">
          <div className="flex flex-wrap gap-2">
            <Pill tone="accent">Verificada</Pill>
            <Pill>Emitida</Pill>
            <Pill>Curso</Pill>
          </div>
          <p className="mt-3 text-lg font-semibold text-text-strong">{data.featuredCredential.title}</p>
          <p className="text-sm text-text-muted">
            {data.featuredCredential.issuerName} · Titular: {data.holder.name} · Emitida el {formatDay(data.featuredCredential.issuedAt)}
          </p>
          <p className="mt-3 flex items-start gap-2 rounded-control bg-surface-muted px-3 py-2 text-xs leading-5 text-text-muted">
            <History className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Resultado que mostró Scope el {formatDay(historical.observedAt)}: autenticidad {historical.authenticity}, estado {historical.credentialStatus}, red {historical.blockchainEvidence}. Es un registro histórico: no confirma el estado actual ni que no haya sido revocada después.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Check ok={authorship.ok} icon={<KeyRound className="size-4" />} title="Autoría">
            <p>Se recupera en tu navegador quién firmó y se compara con la clave del DID Document del emisor.</p>
            <p className="mono text-text-muted">firmante {shortHash(authorship.signer)}</p>
            <p className="mono text-text-muted">publicada {shortHash(authorship.published)}</p>
            <p className="text-xs text-text-subtle">DID Document archivado el {formatDay(historical.issuerDidDocumentRetrievedAt)}.</p>
          </Check>
          <Check ok={null} icon={<Fingerprint className="size-4" />} title="Integridad">
            <p>La firma cubre esta huella canon_v2 del contenido emitido.</p>
            <p className="mono text-text-muted">{shortHash(historical.canonicalHash, 14, 10)}</p>
            <p className="text-xs text-text-subtle">Recalcularla exige el contenido completo que presenta el titular. Probalo con la credencial de ejemplo.</p>
          </Check>
          <Check ok={null} icon={<Link2 className="size-4" />} title="Registro en la red">
            <p>Huella registrada en Base Sepolia (red de pruebas) el {formatDay(historical.chain.registeredAt)}.</p>
            <p className="mono text-text-muted">bloque {historical.chain.blockNumber}</p>
            <a className="inline-flex items-center gap-1 font-semibold text-link underline-offset-4 hover:underline" href={`${BASESCAN}/tx/${historical.chain.txHash}`} target="_blank" rel="noreferrer">
              Ver transacción en BaseScan <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </Check>
        </div>
      </div>
    </BrowserFrame>
  );
}

function TamperDemo() {
  const [title, setTitle] = useState(demoCredential.title.trim().replace(/\s+/g, ' '));
  const [hours, setHours] = useState(String(demoCredential.hours));

  const result = useMemo(() => {
    const parsedHours = Number(hours);
    const presented = { ...demoCredential, title, hours: Number.isFinite(parsedHours) && hours.trim() !== '' ? parsedHours : null };
    let hash = '';
    try {
      hash = canonicalHash(presented);
    } catch {
      hash = '';
    }
    const envelope = scopeProofV1Envelope(demoProof.verificationMethod, demoProof.canonicalHash);
    const signerOk = recoverSigner(envelope, demoProof.proofValue) === addressFromJwk(demoIssuerJwk);
    return { hash, integrityOk: hash === demoProof.canonicalHash, signerOk };
  }, [title, hours]);

  const altered = !result.integrityOk;

  return (
    <div className="rounded-card border border-border-default bg-surface p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-text-strong">Credencial de ejemplo</p>
        <Pill tone="warning">Ejemplo · clave pública de prueba, no es una credencial real</Pill>
      </div>
      <p className="mt-2 text-sm leading-6 text-text-muted">
        Está firmada con el mismo formato que Scope. Cambiá un dato: tu navegador recalcula la huella canon_v2 y la
        compara con la que cubre la firma.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
        <label className="grid gap-1.5 text-sm font-medium text-text-strong">
          Título
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="h-11 w-full min-w-0 rounded-control border border-border-control bg-surface px-3 text-text-strong" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-text-strong">
          Horas
          <input value={hours} inputMode="numeric" onChange={(event) => setHours(event.target.value)} className="h-11 w-full min-w-0 rounded-control border border-border-control bg-surface px-3 text-text-strong" />
        </label>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Check ok={result.integrityOk} icon={<Fingerprint className="size-4" />} title="Integridad">
          <p className="mono text-text-muted">calculada {shortHash(result.hash || '—', 12, 10)}</p>
          <p className="mono text-text-muted">firmada {shortHash(demoProof.canonicalHash, 12, 10)}</p>
        </Check>
        <Check ok={result.signerOk} icon={<KeyRound className="size-4" />} title="Autoría de la firma">
          <p>La firma es válida para la huella original del emisor de ejemplo.</p>
        </Check>
      </div>
      <div className={cx('mt-4 flex flex-wrap items-center justify-between gap-3 rounded-control px-4 py-3 text-sm font-semibold', altered ? 'bg-status-error-soft text-status-error' : 'bg-status-valid-soft text-status-valid')} aria-live="polite">
        {altered ? 'Contenido alterado: la firma no corresponde a estos datos.' : 'Contenido íntegro: coincide con lo que firmó el emisor.'}
        {altered ? (
          <button type="button" onClick={() => { setTitle('Programación Avanzada'); setHours('60'); }} className="inline-flex items-center gap-1.5 rounded-control border border-current px-3 py-1.5 text-xs">
            <RotateCcw className="size-3.5" aria-hidden /> Restaurar
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function StepVerify() {
  const [tab, setTab] = useState<'real' | 'demo'>('real');
  return (
    <div>
      <div role="radiogroup" aria-label="Qué verificar" className="mb-5 grid w-full grid-cols-2 rounded-control border border-border-default bg-surface p-1 sm:inline-grid sm:w-auto">
        {[
          ['real', 'Credencial real (histórica)'],
          ['demo', 'Probá alterar una credencial']
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={tab === value}
            onClick={() => setTab(value as 'real' | 'demo')}
            className={cx('rounded-[0.55rem] px-3 py-2 text-center text-sm leading-5 font-semibold transition sm:px-4', tab === value ? 'bg-primary text-on-primary' : 'text-text-muted hover:text-text-strong')}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'real' ? <RealCredential /> : <TamperDemo />}
    </div>
  );
}
