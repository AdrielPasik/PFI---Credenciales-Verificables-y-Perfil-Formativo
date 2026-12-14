import { Archive, ArrowUpRight, BrainCircuit, Database, FileCode2, FileLock2, Fingerprint, Link2, Server } from 'lucide-react';
import type { ComponentType } from 'react';

import { SectionHeading, cx } from '@/components/ui';

const CONTRACT = '0xCb7401e268f61b1242B17fE141453471CFbdc6e1';
const DID_URL = 'https://api.scopeedu.technology/did/issuers/055bb876-b98d-4925-a38c-e7e65aeea535/did.json';

type Tone = 'live' | 'rest' | 'kept';

const TONE: Record<Tone, { label: string; dot: string; chip: string }> = {
  live: { label: 'Público hoy', dot: 'bg-status-valid', chip: 'bg-status-valid-soft text-status-valid' },
  kept: { label: 'Conservado', dot: 'bg-brand-600', chip: 'bg-surface-muted text-text-strong' },
  rest: { label: 'En reposo', dot: 'bg-text-subtle', chip: 'bg-surface-muted text-text-muted' }
};

const ITEMS: { icon: ComponentType<{ className?: string }>; name: string; tech: string; tone: Tone; text: string; href?: string; cta?: string }[] = [
  {
    icon: Link2,
    name: 'Contrato de registro',
    tech: 'Solidity · Base Sepolia',
    tone: 'live',
    text: 'Sigue desplegado en una red pública con las huellas y el estado registrados durante la demostración.',
    href: `https://sepolia.basescan.org/address/${CONTRACT}`,
    cta: 'Ver en el explorador'
  },
  {
    icon: Fingerprint,
    name: 'Identidad del emisor',
    tech: 'did:web',
    tone: 'live',
    text: 'El documento DID del emisor de demostración sigue publicado en su dominio.',
    href: DID_URL,
    cta: 'Abrir did.json'
  },
  {
    icon: Server,
    name: 'API',
    tech: 'NestJS · ECS Fargate',
    tone: 'rest',
    text: 'Servicio escalado a cero tareas. La imagen desplegada se conserva en ECR.'
  },
  {
    icon: BrainCircuit,
    name: 'Servicio de IA',
    tech: 'FastAPI · ECS Fargate',
    tone: 'rest',
    text: 'Servicio escalado a cero tareas. La imagen desplegada se conserva en ECR.'
  },
  {
    icon: Database,
    name: 'Base de datos',
    tech: 'PostgreSQL 16 · RDS',
    tone: 'kept',
    text: 'Archivada en un snapshot final, cifrado, tomado al retirar la instancia.'
  },
  {
    icon: FileLock2,
    name: 'Evidencia documental',
    tech: 'S3 privado',
    tone: 'kept',
    text: 'El almacenamiento privado de documentos se conserva.'
  },
  {
    icon: FileCode2,
    name: 'Infraestructura',
    tech: 'Terraform',
    tone: 'kept',
    text: 'Toda la infraestructura está definida como código, con su estado conservado.'
  }
];

const COLUMN_HINT: Record<Tone, string> = { live: 'se puede comprobar', kept: 'recuperable', rest: 'escalado a cero' };

const PHASES = [
  { title: 'Desarrollo', text: 'Entornos locales, red de pruebas y despliegue progresivo.' },
  { title: 'En producción en AWS', text: 'Sistema completo en servicios reales durante la demostración y la defensa.', current: true },
  { title: 'En reposo', text: 'Desde el 13 de diciembre de 2026, para no sostener costos de una demo.' }
];

export function DeploymentStatus() {
  return (
    <section id="despliegue" aria-labelledby="despliegue-title" className="py-24 md:py-32">
      <div className="section-shell">
        <SectionHeading
          id="despliegue-title"
          eyebrow="Despliegue"
          title={
            <>
              Funcionó en producción. <span className="em-mark">Hoy está en reposo.</span>
            </>
          }
          lead="Scope no es una maqueta: estuvo desplegado en AWS con todos sus servicios. Terminada la evaluación, retiré la infraestructura activa y conservé lo necesario para volver a levantarla."
        />

        <ol className="deploy-rail reveal relative mt-14 grid gap-4 md:grid-cols-3" aria-label="Etapas del despliegue">
          {PHASES.map((phase, i) => (
            <li key={phase.title} className="relative md:pt-9">
              <span
                aria-hidden
                className={cx(
                  'deploy-dot absolute top-0 left-5 hidden size-4 rounded-full border-2 md:block',
                  phase.current ? 'border-brand-600 bg-brand-600 status-pulse' : i === 2 ? 'border-text-subtle bg-surface' : 'border-brand-600 bg-surface'
                )}
              />
              <div
                className={cx(
                  'h-full rounded-card border p-5',
                  phase.current ? 'border-brand-600 bg-brand-900 text-white shadow-lg' : 'border-border-default bg-surface'
                )}
              >
                <span className={cx('text-xs font-semibold tracking-[0.16em] uppercase', phase.current ? 'text-[#8fd5d9]' : 'text-text-subtle')}>
                  Etapa {i + 1}
                </span>
                <p className={cx('mt-2 text-lg font-semibold', phase.current ? 'text-white' : 'text-text-strong')}>{phase.title}</p>
                <p className={cx('mt-1 text-sm leading-6', phase.current ? 'text-brand-100/85' : 'text-text-muted')}>{phase.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="reveal mt-14 grid gap-6 lg:grid-cols-3">
          {(['live', 'kept', 'rest'] as Tone[]).map((key) => {
            const tone = TONE[key];
            return (
              <section key={key} aria-label={tone.label} className="flex flex-col gap-3">
                <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-text-strong uppercase">
                  <span className={cx('size-2.5 rounded-full', tone.dot, key === 'live' && 'status-pulse')} aria-hidden />
                  {tone.label}
                  <span className="font-normal tracking-normal text-text-subtle normal-case">· {COLUMN_HINT[key]}</span>
                </h3>
                <ul className="flex flex-col gap-3">
                  {ITEMS.filter((item) => item.tone === key).map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.name}
                        className={cx(
                          'flex gap-4 rounded-card border bg-surface p-4',
                          key === 'live' ? 'border-status-valid/40' : key === 'rest' ? 'border-dashed border-border-strong' : 'border-border-default'
                        )}
                      >
                        <span
                          className={cx(
                            'grid size-11 shrink-0 place-items-center rounded-full border',
                            key === 'live' ? 'border-status-valid/40 bg-status-valid-soft text-status-valid' : 'border-border-default bg-surface-muted text-text-strong',
                            key === 'rest' && 'opacity-70'
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-text-strong">{item.name}</p>
                          <p className="text-xs font-medium tracking-wide text-text-subtle">{item.tech}</p>
                          <p className="mt-1.5 text-sm leading-6 text-text-muted">{item.text}</p>
                          {item.href ? (
                            <a
                              href={item.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-underline mt-2 inline-flex items-center gap-1 text-sm font-semibold text-text-strong"
                            >
                              {item.cta}
                              <ArrowUpRight className="size-4" aria-hidden />
                            </a>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {key === 'live' ? (
                  <p className="flex gap-2 px-1 text-xs leading-5 text-text-muted">
                    <Archive className="mt-0.5 size-4 shrink-0 text-text-subtle" aria-hidden />
                    Con la infraestructura en reposo, la aplicación no está disponible para operar.
                  </p>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
