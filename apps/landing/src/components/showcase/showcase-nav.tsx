'use client';

import { createContext, useContext } from 'react';

/** Intención de navegación entre etapas: permite recorrer la trazabilidad en ambos sentidos. */
export type NavIntent = { requirementIndex?: number; excerpt?: string };

export type ShowcaseNav = {
  goTo: (slug: string, intent?: NavIntent) => void;
  intent: NavIntent | null;
};

export const ShowcaseNavContext = createContext<ShowcaseNav>({ goTo: () => undefined, intent: null });

export const useShowcaseNav = () => useContext(ShowcaseNavContext);
