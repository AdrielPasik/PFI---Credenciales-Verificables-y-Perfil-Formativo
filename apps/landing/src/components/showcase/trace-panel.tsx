'use client';

import { ArrowUpRight, BadgeCheck, FileText, Gavel, Quote, Sparkles, Wallet } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

import { useShowcaseNav } from '@/components/showcase/showcase-nav';
import { cx } from '@/components/ui';
import type { Trace } from '@/lib/trace';

const STATE_LABEL: Record<string, string> = {
  SUPPORTED: 'Respaldado por la evidencia',
  NOT_ASSESSABLE: 'No evaluable con evidencia formativa'
};

const TYPE_LABEL: Record<string, string> = { course: 'Curso', academic_subject: 'Materia' };

/** Origen de cada capa: lo que declaró el emisor, lo que interpretó la IA y lo que decidieron las reglas. */
const KIND = {
  rules: { label: 'Resultado por reglas', className: 'bg-inverse text-white' },
  reasoning: { label: 'Evidence Reasoning', className: 'bg-accent-tint text-accent' },
  issuer: { label: 'Emitido y firmado', className: 'bg-status-valid-soft text-status-valid' },
  ai: { label: 'Interpretación IA', className: 'bg-status-evidence-soft text-status-evidence' },
  source: { label: 'Fuente original', className: 'bg-status-draft-soft text-text-default' }
} as const;

function Layer({ index, kind, icon, title, children }: { index: number; kind: keyof typeof KIND; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="trace-step relative pb-6 pl-11 last:pb-0" style={{ '--i': index } as React.CSSProperties}>
      <span className="absolute top-0 left-0 grid size-8 place-items-center rounded-full border border-border-strong bg-surface text-accent shadow-sm">{icon}</span>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-text-strong">{title}</p>
        <span className={cx('rounded-pill px-2 py-0.5 text-[0.68rem] font-semibold', KIND[kind].className)}>{KIND[kind].label}</span>
      </div>
      <div className="mt-2 text-sm leading-6 text-text-muted">{children}</div>
    </li>
  );
}

function LinkButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="link-arrow mt-2 flex w-fit items-center gap-1 text-sm font-semibold text-link">
      {children} <ArrowUpRight className="size-3.5" aria-hidden />
    </button>
  );
}

function SourceText({ lines, excerpt }: { lines: string[]; excerpt: string }) {
  return (
    <div className="mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-control border border-border-default bg-surface-muted p-3 text-[0.8rem] leading-6 text-text-default">
      {lines.map((line) => {
        const at = line.indexOf(excerpt);
        return (
          <p key={line} className={line.startsWith('•') ? '' : 'mb-2'}>
            {at < 0 ? (
              line
            ) : (
              <Fragment>
                {line.slice(0, at)}
                <mark className="highlight-mark trace-mark">{excerpt}</mark>
                {line.slice(at + excerpt.length)}
              </Fragment>
            )}
          </p>
        );
      })}
    </div>
  );
}

export function TracePanel({ trace, id }: { trace: Trace; id: string }) {
  const { goTo } = useShowcaseNav();
  const { requirement, credential, source } = trace;

  return (
    <div id={id} className="trace-panel mt-3 rounded-card border border-accent-tint bg-surface p-4 md:p-5">
      <p className="text-xs font-semibold tracking-wider text-accent uppercase">Del resultado a la fuente</p>
      {/* Mapa del hilo: cada capa se enciende cuando la traza llega a ella. */}
      <p aria-hidden className="trace-map mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem] font-semibold text-text-subtle">
        {['Requisito', 'Evidencia', 'Credencial', 'Interpretación', 'Fuente'].map((label, index) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            {index > 0 ? <span className="trace-map-link h-px w-3 bg-border-strong" style={{ '--i': index } as React.CSSProperties} /> : null}
            <span className="trace-map-step rounded-pill border border-border-default px-2 py-0.5" style={{ '--i': index } as React.CSSProperties}>
              {label}
            </span>
          </span>
        ))}
      </p>
      <ol className="trace-line relative mt-5">
        <Layer index={0} kind="rules" icon={<Gavel className="size-4" aria-hidden />} title={`Requisito ${requirement.index + 1}`}>
          {requirement.text} <strong className="font-semibold text-text-strong">{STATE_LABEL[requirement.finalState] ?? requirement.finalState}.</strong>{' '}
          <span className="em">El estado lo fija una política determinista, no el modelo.</span>
        </Layer>

        <Layer index={1} kind="reasoning" icon={<Quote className="size-4" aria-hidden />} title="Evidencia usada">
          <q className="text-text-default">{trace.excerpt}</q>
        </Layer>

        <Layer index={2} kind="issuer" icon={<BadgeCheck className="size-4" aria-hidden />} title={credential.title}>
          {TYPE_LABEL[credential.type] ?? 'Credencial'} emitida por {credential.issuer}.{' '}
          {credential.inWallet ? (
            <span className="inline-flex items-center gap-1">
              <Wallet className="size-3.5 text-accent" aria-hidden /> Forma parte de la wallet y del perfil de Adriel.
            </span>
          ) : null}
          {credential.isFeatured ? <LinkButton onClick={() => goTo('verificacion')}>Ver su verificación</LinkButton> : null}
        </Layer>

        <Layer index={3} kind="ai" icon={<Sparkles className="size-4" aria-hidden />} title="Interpretación semántica">
          {credential.isFeatured ? (
            <>
              Áreas, habilidades y conceptos inferidos de esta fuente.
              <LinkButton onClick={() => goTo('semantica', { excerpt: trace.excerpt })}>Ver el fragmento en la interpretación</LinkButton>
            </>
          ) : credential.hasAnalysis ? (
            'Esta credencial tiene análisis semántico; su detalle no se incluye en esta página.'
          ) : (
            'Sin análisis semántico registrado.'
          )}
        </Layer>

        <Layer index={4} kind="source" icon={<FileText className="size-4" aria-hidden />} title={source.kind === 'fragment' && source.origin === 'DOCUMENT' ? 'Documento del programa' : 'Texto declarado'}>
          {source.kind === 'full-text' ? (
            <>
              Texto completo que analizó Scope, con el fragmento citado:
              <SourceText lines={source.lines} excerpt={source.excerpt} />
            </>
          ) : (
            <>
              {source.origin === 'DOCUMENT'
                ? `Fragmento del PDF${source.page ? `, página ${source.page}` : ''}. El documento original no se publica en este sitio.`
                : 'Se preservó el fragmento citado con su contexto; el texto completo no se incluye.'}
              <p className="mt-2 rounded-control border border-border-default bg-surface-muted p-3 text-[0.8rem] leading-6 text-text-default">
                {source.before ? `…${source.before.slice(-140)} ` : ''}
                <mark className="highlight-mark trace-mark">{source.excerpt}</mark>
                {source.after ? ` ${source.after.slice(0, 140)}…` : ''}
              </p>
            </>
          )}
        </Layer>
      </ol>
    </div>
  );
}
