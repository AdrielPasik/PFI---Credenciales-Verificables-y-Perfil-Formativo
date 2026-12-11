import { describe, expect, it } from 'vitest';

import data from '@/data/landing-data.json';
import { FEATURED_SOURCE_LINES, buildTrace, requirementsCitingExcerpt } from '@/lib/trace';

const allTraces = data.reasoning.results.flatMap((result, r) => result.evidence.map((_, e) => buildTrace(r, e)!));

describe('trazabilidad inversa', () => {
  it('construye una traza por cada evidencia registrada, y ninguna más', () => {
    const total = data.reasoning.results.reduce((sum, result) => sum + result.evidence.length, 0);
    expect(allTraces).toHaveLength(total);
    expect(buildTrace(99, 0)).toBeNull();
    expect(buildTrace(0, 99)).toBeNull();
  });

  it('conserva el estado final histórico y el fragmento citado sin modificarlos', () => {
    for (const trace of allTraces) {
      const result = data.reasoning.results[trace.requirement.index];
      expect(trace.requirement.finalState).toBe(result.finalState);
      expect(result.evidence[trace.evidenceIndex].excerpt).toBe(trace.excerpt);
    }
  });

  it('cada credencial de la traza existe en la wallet real del titular', () => {
    for (const trace of allTraces) {
      expect(trace.credential.inWallet).toBe(true);
      expect(data.wallet.some((item) => item.title === trace.credential.title)).toBe(true);
    }
  });

  it('solo ofrece el texto completo cuando el fragmento aparece literalmente en la fuente preservada', () => {
    for (const trace of allTraces) {
      if (trace.source.kind === 'full-text') {
        expect(trace.credential.isFeatured).toBe(true);
        expect(FEATURED_SOURCE_LINES.some((line) => line.includes(trace.source.excerpt))).toBe(true);
      }
    }
    expect(allTraces.some((trace) => trace.source.kind === 'full-text')).toBe(true);
  });

  it('los documentos no preservados quedan como fragmento con su página, nunca como fuente completa', () => {
    const documents = allTraces.filter((trace) => trace.source.kind === 'fragment' && trace.source.origin === 'DOCUMENT');
    expect(documents.length).toBeGreaterThan(0);
    for (const trace of documents) expect(trace.credential.isFeatured).toBe(false);
  });

  it('el regreso desde un fragmento lleva solo a requisitos que realmente lo citaron', () => {
    for (const line of FEATURED_SOURCE_LINES) {
      for (const { index } of requirementsCitingExcerpt(line)) {
        expect(data.reasoning.results[index].evidence.some((evidence) => evidence.excerpt === line)).toBe(true);
      }
    }
    const excerpt = data.reasoning.results[3].evidence[0].excerpt;
    expect(requirementsCitingExcerpt(excerpt).map((item) => item.index)).toContain(3);
  });
});
