'use client';

import { BrainCircuit, Database, FileLock2, Fingerprint, Globe, Link2, Network, Server, Smartphone } from 'lucide-react';
import { useCallback, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';

import { SectionHeading, cx } from '@/components/ui';

/**
 * Arquitectura con la estructura del diagrama de la defensa: clientes, backend en AWS
 * (fuera de la cadena) y Base Sepolia como capa externa de evidencia (en la cadena).
 * Solo componentes y relaciones que existieron en el despliegue de demostración.
 */
type NodeId = 'web' | 'mobile' | 'did' | 'alb' | 'api' | 'ai' | 'rds' | 's3' | 'chain';

const NODES: Record<NodeId, { name: string; tech: string; icon: ComponentType<{ className?: string }>; role: string; limit: string }> = {
  web: { name: 'Frontend web', tech: 'Next.js · Vercel', icon: Globe, role: 'Portal del emisor, wallet del titular y verificación pública.', limit: 'Nunca llama al servicio de IA ni a la red directamente: todo pasa por la API.' },
  mobile: { name: 'App móvil', tech: 'React Native · Expo', icon: Smartphone, role: 'Wallet nativa del titular en Android, con objetivos y análisis.', limit: 'Solo para el titular; usa la misma API que la web.' },
  did: { name: 'Identidad did:web', tech: 'W3C DID · HTTPS', icon: Fingerprint, role: 'Titulares e instituciones tienen un DID que se resuelve por HTTPS; el del emisor publica la clave que firma.', limit: 'Identifica; no reemplaza la autoridad de la institución sobre lo que certifica.' },
  alb: { name: 'ALB', tech: 'HTTPS', icon: Network, role: 'Punto de entrada público del backend.', limit: 'Solo enruta; no contiene lógica de dominio.' },
  api: { name: 'API NestJS', tech: 'NestJS · Prisma · ECS Fargate', icon: Server, role: 'Autoridad del dominio: emisión, firma, huella canónica, verificación, perfiles y orquestación de análisis.', limit: 'Es la única que habla con la base, el almacenamiento, la IA y la red.' },
  ai: { name: 'Servicio de IA', tech: 'Python · FastAPI · ECS Fargate', icon: BrainCircuit, role: 'Análisis semántico, embeddings locales y razonamiento sobre objetivos.', limit: 'Interpreta; el backend valida y persiste. Recibe un token de servicio, no el del usuario.' },
  rds: { name: 'Amazon RDS', tech: 'PostgreSQL 16 · subred privada', icon: Database, role: 'Credenciales, perfiles, objetivos y resultados de análisis.', limit: 'El contenido completo vive fuera de la cadena.' },
  s3: { name: 'Amazon S3', tech: 'Evidencia privada', icon: FileLock2, role: 'Documentos que respaldan las credenciales (programas, certificados).', limit: 'Privado: se accede solo a través de la API.' },
  chain: { name: 'Base Sepolia', tech: 'Solidity · red pública de prueba', icon: Link2, role: 'Contrato que registra la huella canónica de cada credencial y su revocación.', limit: 'Solo huella y estado: referencia externa verificable, no reemplaza a PostgreSQL.' }
};

/** Conexiones reales del despliegue. */
const EDGES: { from: NodeId; to: NodeId; label?: string; vertical?: boolean; over?: boolean }[] = [
  { from: 'web', to: 'alb' },
  { from: 'mobile', to: 'alb' },
  { from: 'alb', to: 'api' },
  { from: 'api', to: 'ai', label: 'HTTP interno', vertical: true },
  { from: 'api', to: 'rds' },
  { from: 'api', to: 's3' },
  { from: 'api', to: 'chain', label: 'adaptador de evidencia', over: true }
];

function Node({ id, active, related, onPick, dark = false, children }: { id: NodeId; active: NodeId; related: boolean; onPick: (id: NodeId) => void; dark?: boolean; children?: ReactNode }) {
  const node = NODES[id];
  const Icon = node.icon;
  const isActive = active === id;
  return (
    <button
      type="button"
      data-node={id}
      aria-pressed={isActive}
      onMouseEnter={() => onPick(id)}
      onFocus={() => onPick(id)}
      onClick={() => onPick(id)}
      className={cx(
        'arch-node relative flex w-full items-start gap-3 rounded-card border p-3.5 text-left transition duration-300',
        dark ? 'border-white/10 bg-[#0a1630] text-white' : 'border-white/12 bg-white/[0.06] text-white',
        isActive && 'is-active border-teal-100 ring-1 ring-teal-100/60',
        !isActive && !related && 'is-dim'
      )}
    >
      <span className={cx('grid size-9 shrink-0 place-items-center rounded-control', dark ? 'bg-teal-100/15 text-teal-100' : 'bg-white/10 text-teal-100')}>
        <Icon className="size-[1.1rem]" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold leading-tight">{node.name}</span>
        <span className="mt-0.5 block text-xs text-teal-100/90">{node.tech}</span>
        {children}
      </span>
    </button>
  );
}

export function Architecture() {
  const [active, setActive] = useState<NodeId>('api');
  const wrap = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<{ d: string; key: string; on: boolean; label?: string; lx: number; ly: number }[]>([]);
  const related = new Set<NodeId>([active, ...EDGES.filter((e) => e.from === active || e.to === active).flatMap((e) => [e.from, e.to])]);

  const measure = useCallback(() => {
    const root = wrap.current;
    if (!root || window.innerWidth < 1024) return setPaths([]);
    const box = root.getBoundingClientRect();
    const rect = (id: NodeId) => root.querySelector<HTMLElement>(`[data-node="${id}"]`)?.getBoundingClientRect();
    setPaths(
      EDGES.flatMap((edge) => {
        const a = rect(edge.from);
        const b = rect(edge.to);
        if (!a || !b) return [];
        const on = edge.from === active || edge.to === active;
        if (edge.vertical) {
          const x = a.left + a.width / 2 - box.left;
          const y1 = a.bottom - box.top;
          const y2 = b.top - box.top;
          return [{ d: `M${x} ${y1} L ${x} ${y2}`, key: `${edge.from}-${edge.to}`, on, label: edge.label, lx: x + 10, ly: (y1 + y2) / 2 + 4 }];
        }
        if (edge.over) {
          // Sale por arriba de la API y pasa por encima de la persistencia hasta la red.
          const x = a.right - 36 - box.left;
          const y1 = a.top - box.top;
          const y2 = b.top + b.height / 2 - box.top;
          const x2 = b.left - box.left;
          return [{ d: `M${x} ${y1} L ${x} ${y2} L ${x2} ${y2}`, key: `${edge.from}-${edge.to}`, on, label: edge.label, lx: x + 12, ly: y2 - 8 }];
        }
        const x1 = a.right - box.left;
        const y1 = a.top + a.height / 2 - box.top;
        const x2 = b.left - box.left;
        const y2 = b.top + b.height / 2 - box.top;
        const mx = x1 + Math.max(14, (x2 - x1) / 2);
        return [{ d: `M${x1} ${y1} L ${mx} ${y1} L ${mx} ${y2} L ${x2} ${y2}`, key: `${edge.from}-${edge.to}`, on, label: edge.label, lx: mx + 8, ly: y1 - 8 }];
      })
    );
  }, [active]);

  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (wrap.current) observer.observe(wrap.current);
    // Re-medir cuando termina la aparición de la sección (las fuentes y el layout ya están estables).
    const settle = window.setTimeout(measure, 900);
    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
    };
  }, [measure]);

  const node = NODES[active];
  const props = { active, onPick: setActive };

  return (
    <section id="arquitectura" aria-labelledby="arquitectura-title" className="on-dark ambient-surface py-24 text-white md:py-32">
      <div className="ambient-light" aria-hidden />
      <div className="section-shell lg:!max-w-[84rem]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
          <SectionHeading
            inverse
            id="arquitectura-title"
            eyebrow="Arquitectura"
            title={
              <>
                El backend concentra la <span className="text-[#8fd5d9]">autoridad</span> del dominio
              </>
            }
            lead="Clientes livianos, una API que decide, un servicio de IA que interpreta y una red pública que solo guarda huellas. Elegí un componente para ver qué hace y con qué se conecta."
          />
          <p className="reveal rounded-card border border-white/15 px-4 py-3 text-xs leading-5 text-brand-100/85">
            <strong className="font-semibold text-white">Desplegada en AWS, hoy en reposo.</strong> Es la arquitectura que
            funcionó durante la demostración. Este sitio es estático y no depende de ella.{' '}
            <a href="#despliegue" className="link-underline font-semibold text-white">Ver su estado</a>
          </p>
        </div>

        <div ref={wrap} className="arch-diagram reveal relative mt-14 grid gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)_14rem] lg:gap-10">
          <svg className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden>
            <defs>
              <marker id="arch-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L8 4 L0 8 z" fill="#8fd5d9" />
              </marker>
            </defs>
            {paths.map((path) => (
              <g key={path.key} className={cx('arch-edge', path.on && 'is-on')}>
                <path d={path.d} markerEnd="url(#arch-arrow)" />
                {path.label ? (
                  <text x={path.lx} y={path.ly}>
                    {path.label}
                  </text>
                ) : null}
              </g>
            ))}
          </svg>

          {/* Clientes */}
          <div className="relative space-y-3">
            <p className="arch-zone">Clientes</p>
            <Node id="web" related={related.has('web')} {...props}>
              <span className="mt-1.5 block text-xs leading-4 text-brand-100/80">Emisor · titular · verificador</span>
            </Node>
            <Node id="mobile" related={related.has('mobile')} {...props}>
              <span className="mt-1.5 block text-xs leading-4 text-brand-100/80">Android · titular</span>
            </Node>
            <Node id="did" related={related.has('did')} {...props} />
          </div>

          {/* AWS: fuera de la cadena */}
          <div className="relative rounded-dialog border border-dashed border-white/25 p-4 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="arch-zone !mb-0">AWS · infraestructura backend</p>
              <span className="rounded-pill border border-white/25 px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-[0.18em] text-brand-100/85 uppercase">Off-chain</span>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-[8.5rem_minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center">
              <Node id="alb" related={related.has('alb')} {...props} />
              <div className="rounded-card border border-dashed border-teal-100/30 p-3">
                <p className="mb-3 text-[0.65rem] font-semibold tracking-[0.18em] text-teal-100/90 uppercase">ECS · Fargate</p>
                <div className="space-y-10">
                  <Node id="api" dark related={related.has('api')} {...props}>
                    <span className="mt-1.5 block text-xs leading-4 text-brand-100/85">reglas · huella canónica</span>
                  </Node>
                  <Node id="ai" related={related.has('ai')} {...props} />
                </div>
              </div>
              <div className="space-y-4">
                <Node id="rds" related={related.has('rds')} {...props} />
                <Node id="s3" related={related.has('s3')} {...props} />
              </div>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs text-brand-100/85">
              {['ECR · imágenes', 'SSM · parámetros', 'CloudWatch · logs', 'Cloud Map · descubrimiento'].map((item) => (
                <li key={item} className="rounded-pill border border-white/15 px-3 py-1">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Externo: en la cadena */}
          <div className="relative space-y-3 lg:border-l lg:border-dashed lg:border-white/25 lg:pl-6">
            <div className="flex items-center justify-between">
              <p className="arch-zone !mb-0">Externo</p>
              <span className="rounded-pill bg-accent-solid px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-[0.18em] text-white uppercase">On-chain</span>
            </div>
            <Node id="chain" related={related.has('chain')} {...props} />
            <p className="border-l-2 border-teal-100/60 pl-3 text-sm leading-6 text-brand-100/90">
              <span className="em">Solo huella canónica y estado.</span> Referencia externa verificable; no reemplaza a PostgreSQL.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div aria-live="polite" className="arch-detail rounded-dialog border border-white/15 bg-white/[0.05] p-6">
            <p className="text-xs font-semibold tracking-wider text-teal-100 uppercase">{node.tech}</p>
            <p className="mt-1 text-xl font-semibold">{node.name}</p>
            <p className="mt-3 leading-7 text-brand-100/90">{node.role}</p>
            <p className="mt-3 border-t border-white/15 pt-3 text-sm leading-6 text-brand-100/85">{node.limit}</p>
          </div>
          <div className="flex flex-col justify-center gap-3">
            <p className="text-sm leading-6 text-brand-100/90">
              <span className="mr-2 rounded-pill border border-white/25 px-2 py-0.5 text-[0.65rem] font-semibold tracking-[0.18em] uppercase">Off-chain</span>
              credencial completa · documentos y evidencias · datos personales · perfil formativo · resultados de IA
            </p>
            <p className="statement !text-white">Coordina servicios especializados sin delegarles decisiones críticas.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
