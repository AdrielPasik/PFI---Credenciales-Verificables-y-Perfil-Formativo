'use client';

import { Boxes, BrainCircuit, Cloud, Database, Globe, Link2, Server, Smartphone } from 'lucide-react';
import { useState } from 'react';

import { SectionHeading, cx } from '@/components/ui';

const NODES = [
  { id: 'web', icon: Globe, name: 'Web', tech: 'Next.js · React', role: 'Portal del emisor, wallet del titular y verificación pública.', limit: 'Nunca llama al servicio de IA ni a la red directamente.' },
  { id: 'mobile', icon: Smartphone, name: 'App móvil', tech: 'React Native · Expo', role: 'Wallet nativa del titular, con objetivos y análisis.', limit: 'Solo para el titular; usa la misma API.' },
  { id: 'api', icon: Server, name: 'API', tech: 'NestJS · Prisma', role: 'Autoridad del dominio: emisión, firma, verificación, perfiles y orquestación de análisis.', limit: 'Única que habla con la base, la IA y la red.' },
  { id: 'db', icon: Database, name: 'Base de datos', tech: 'PostgreSQL', role: 'Credenciales, evidencias, análisis y objetivos.', limit: 'El contenido completo vive fuera de la cadena.' },
  { id: 'ai', icon: BrainCircuit, name: 'Servicio de IA', tech: 'Python · FastAPI', role: 'Análisis semántico, embeddings locales y razonamiento sobre objetivos.', limit: 'Interno: recibe un token de servicio, no el del usuario.' },
  { id: 'chain', icon: Link2, name: 'Registro en red', tech: 'Solidity · Base Sepolia', role: 'Contrato que registra la huella canónica de cada credencial y su revocación.', limit: 'Red de pruebas: guarda huellas, no contenido académico.' }
] as const;

export function Architecture() {
  const [active, setActive] = useState<string>('api');
  const node = NODES.find((item) => item.id === active) ?? NODES[2];

  return (
    <section id="arquitectura" aria-labelledby="arquitectura-title" className="ambient-surface py-24 text-white md:py-32">
      <div className="ambient-light" aria-hidden />
      <div className="section-shell">
        <SectionHeading
          inverse
          id="arquitectura-title"
          eyebrow="Arquitectura"
          title="Un sistema real, desplegado y demostrado"
          lead="Scope se implementó como un monorepo con web, app móvil, API, servicio de IA y contrato inteligente, y se desplegó en AWS para la demostración del proyecto."
        />
        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {NODES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={active === item.id}
                onMouseEnter={() => setActive(item.id)}
                onFocus={() => setActive(item.id)}
                onClick={() => setActive(item.id)}
                className={cx('flex flex-col items-start gap-3 rounded-card border p-4 text-left transition', active === item.id ? 'border-teal-100 bg-white/15' : 'border-white/15 bg-white/5 hover:bg-white/10')}
              >
                <item.icon className="size-5 text-teal-100" aria-hidden />
                <span>
                  <span className="block font-semibold">{item.name}</span>
                  <span className="block text-xs text-brand-100/75">{item.tech}</span>
                </span>
              </button>
            ))}
            <div className="col-span-2 flex items-center gap-3 rounded-card border border-dashed border-white/25 p-4 sm:col-span-3">
              <Cloud className="size-5 shrink-0 text-teal-100" aria-hidden />
              <p className="text-sm leading-6 text-brand-100/85">
                <strong className="text-white">AWS</strong> con Terraform: ECS Fargate, RDS PostgreSQL, ALB, ECR, Cloud Map,
                CloudWatch y Step Functions, desplegado desde GitHub Actions con OIDC.
              </p>
            </div>
          </div>
          <div aria-live="polite" className="rounded-dialog border border-white/15 bg-white/[0.06] p-7">
            <p className="flex items-center gap-2 text-sm text-teal-100">
              <Boxes className="size-4" aria-hidden /> {node.tech}
            </p>
            <p className="mt-2 text-2xl font-semibold">{node.name}</p>
            <p className="mt-4 leading-7 text-brand-100/90">{node.role}</p>
            <p className="mt-4 border-t border-white/15 pt-4 text-sm leading-6 text-brand-100/75">{node.limit}</p>
            <p className="mt-8 rounded-control bg-white/10 px-4 py-3 text-xs leading-5 text-brand-100/80">
              Demostración completada. La infraestructura productiva se apaga después de la presentación: este sitio es
              estático y no depende de ella.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
