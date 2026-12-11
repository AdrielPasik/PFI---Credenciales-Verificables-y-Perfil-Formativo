'use client';

import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { asset } from '@/lib/asset';

const LINKS = [
  ['#problema', 'El problema'],
  ['#recorrido', 'Recorrido'],
  ['#inteligencia-artificial', 'IA'],
  ['#arquitectura', 'Arquitectura'],
  ['#proyecto', 'Proyecto']
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark');
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try {
      localStorage.setItem('scope-landing-theme', next ? 'dark' : 'light');
    } catch {
      // Sin almacenamiento: el cambio vale para esta visita.
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'ambient-header shadow-sm' : 'bg-transparent'
      }`}
    >
      <span aria-hidden className="scroll-progress" />
      <div className="section-shell flex h-16 items-center justify-between gap-4">
        <a href="#inicio" className="flex items-center gap-2.5 text-white" aria-label="Scope, volver al inicio">
          <img src={asset("/brand/scope-logo-invertido-96.png")} alt="" width={36} height={36} className="size-9 object-contain" />
          <span className="text-lg font-bold tracking-tight">Scope</span>
        </a>
        <nav aria-label="Secciones" className="hidden items-center gap-1 md:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="rounded-control px-3 py-2 text-sm font-medium text-brand-100/85 transition hover:bg-white/10 hover:text-white">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Activar tema claro' : 'Activar tema oscuro'}
            className="grid size-10 place-items-center rounded-control border border-white/20 text-white transition hover:bg-white/10"
          >
            {dark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label="Menú"
            className="grid size-10 place-items-center rounded-control border border-white/20 text-white md:hidden"
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="menu-movil" aria-label="Secciones" className="section-shell grid gap-1 pb-4 md:hidden">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-control px-3 py-3 text-base font-medium text-white hover:bg-white/10">
              {label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
