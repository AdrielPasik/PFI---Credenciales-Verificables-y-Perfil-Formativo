import { describe, expect, it } from 'vitest';

import data from '@/data/landing-data.json';

/** La figura de la portada muestra la credencial destacada y otras tres: deben ser reales y haber aportado evidencia. */
const BEHIND = ['Ingeniería de Datos I', 'Análisis de datos con Python para negocios', 'Análisis y Visualización de Datos con Power BI'];

describe('portada', () => {
  it('las credenciales del escenario existen en la wallet real', () => {
    for (const title of BEHIND) expect(data.wallet.some((item) => item.title === title)).toBe(true);
  });

  it('las credenciales del escenario fueron citadas por el análisis del objetivo', () => {
    const cited = new Set(data.reasoning.results.flatMap((result) => result.evidence.map((evidence) => evidence.credentialTitle)));
    for (const title of [...BEHIND, data.featuredCredential.title]) expect(cited.has(title)).toBe(true);
  });

  it('el recuento del chip de objetivo sale del resultado histórico sin modificar', () => {
    const supported = data.reasoning.results.filter((result) => result.finalState === 'SUPPORTED').length;
    expect(supported).toBe(data.reasoning.stateSummary.supportedCount);
  });

  it('la figura cuenta las credenciales restantes de la wallet sin inventarlas', () => {
    expect(data.wallet.length - (BEHIND.length + 1)).toBe(data.profile.credentialsCount - 4);
  });
});
