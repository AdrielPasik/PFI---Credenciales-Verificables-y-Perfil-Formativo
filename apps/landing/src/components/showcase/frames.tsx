import type { ReactNode } from 'react';
import { asset } from '@/lib/asset';

export function BrowserFrame({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="frame-browser">
      <div className="flex items-center gap-3 border-b border-border-default bg-surface px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#f27c6b]" />
          <span className="size-2.5 rounded-full bg-[#f4c255]" />
          <span className="size-2.5 rounded-full bg-[#5fc28a]" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-pill bg-surface-muted px-3 py-1 text-center text-xs text-text-subtle">{url}</span>
      </div>
      <div className="md:max-h-[38rem] md:overflow-y-auto">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="frame-phone mx-auto w-[19rem]">
      <div className="flex items-center justify-between bg-inverse px-5 pt-2 pb-1 text-[0.65rem] font-semibold text-white" aria-hidden>
        <span>9:41</span>
        <span className="h-4 w-16 rounded-pill bg-black/60" />
        <span>5G</span>
      </div>
      <div className="max-h-[34rem] overflow-y-auto overscroll-contain">{children}</div>
    </div>
  );
}

/** Barra superior de la app web real: azul marino con la línea de luz petróleo. */
export function AppBar({ context, right }: { context: string; right?: ReactNode }) {
  return (
    <div className="ambient-header flex items-center justify-between gap-3 px-5 py-3 text-white">
      <span className="flex items-center gap-2.5">
        <img src={asset("/brand/scope-logo-invertido-96.png")} alt="" width={28} height={28} className="size-7 object-contain" />
        <span className="border-l border-white/20 pl-2.5 text-xs text-brand-100/85">{context}</span>
      </span>
      {right}
    </div>
  );
}
