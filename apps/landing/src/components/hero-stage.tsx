'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';

/**
 * Escenario de la portada: las capas se desplazan apenas según el puntero para dar
 * profundidad. Solo con mouse y sin movimiento reducido; en táctil queda quieto.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty('--px', x.toFixed(3));
      node.style.setProperty('--py', y.toFixed(3));
    });
  }

  function leave() {
    cancelAnimationFrame(frame.current);
    ref.current?.style.setProperty('--px', '0');
    ref.current?.style.setProperty('--py', '0');
  }

  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className="hero-stage relative mx-auto hidden w-full max-w-[40rem] sm:block lg:max-w-none">
      {children}
    </div>
  );
}
