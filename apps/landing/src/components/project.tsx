import { Award, Code2, GraduationCap, UserRound } from 'lucide-react';
import { asset } from '@/lib/asset';

const REPOSITORY = 'https://github.com/AdrielPasik/PFI---Credenciales-Verificables-y-Perfil-Formativo';

export function Project() {
  return (
    <section id="proyecto" aria-labelledby="proyecto-title" className="py-24 md:py-32">
      <div className="section-shell">
        <div className="grid overflow-hidden rounded-dialog border border-border-default bg-surface shadow-card lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="p-8 md:p-12">
            <p className="eyebrow">Sobre el proyecto</p>
            <h2 id="proyecto-title" className="display-title mt-3 text-3xl text-text-strong md:text-4xl">
              Proyecto Final de Ingeniería Informática
            </h2>
            <p className="mt-5 text-lg leading-8 text-text-muted">
              Scope fue desarrollado como prototipo funcional, con una arquitectura real, y presentado en la Universidad
              Argentina de la Empresa en 2026.
            </p>
            <dl className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                { icon: UserRound, label: 'Autor', value: 'Adriel Pasik' },
                { icon: GraduationCap, label: 'Universidad', value: 'UADE · 2026' },
                { icon: Award, label: 'Calificación', value: '9 (nueve)' }
              ].map((item) => (
                <div key={item.label}>
                  <dt className="flex items-center gap-2 text-xs font-semibold tracking-wider text-text-subtle uppercase">
                    <item.icon className="size-4 text-accent" aria-hidden /> {item.label}
                  </dt>
                  <dd className="mt-2 text-lg font-semibold text-text-strong">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={REPOSITORY} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-control bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover">
                <Code2 className="size-4" aria-hidden /> Ver el repositorio
              </a>
              <a href="#recorrido" className="inline-flex h-11 items-center rounded-control border border-border-strong px-5 text-sm font-semibold text-text-strong transition hover:border-border-emphasis">
                Volver al recorrido
              </a>
            </div>
          </div>
          <div className="ambient-surface flex flex-col justify-between gap-10 p-8 text-white md:p-12">
            <div className="ambient-light" aria-hidden />
            <img src={asset("/brand/scope-logo-invertido-640.webp")} alt="Scope" width={144} height={144} loading="lazy" className="w-36" />
            <blockquote className="text-2xl leading-snug font-semibold tracking-tight">
              “Una nueva forma de entender tu trayectoria.”
            </blockquote>
            <p className="text-xs leading-5 text-brand-100/75">
              Sitio personal de presentación del proyecto. No es un sitio oficial de UADE ni implica aval o patrocinio
              institucional.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border-default py-10">
      <div className="section-shell flex flex-col gap-3 text-sm text-text-muted md:flex-row md:items-center md:justify-between">
        <p>Scope · Proyecto Final de Ingeniería Informática · Adriel Pasik · 2026</p>
        <p>Los datos del recorrido provienen de la demostración del proyecto, capturados el 11 dic 2026.</p>
      </div>
    </footer>
  );
}
