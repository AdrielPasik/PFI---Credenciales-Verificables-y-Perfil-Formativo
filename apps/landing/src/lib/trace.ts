import data from '@/data/landing-data.json';

/**
 * Trazabilidad inversa construida SOLO con relaciones registradas por Scope:
 * requisito → evidencia citada por Evidence Reasoning → credencial → fuente.
 * No se infieren vínculos entre áreas del perfil y credenciales (el sistema
 * no los expone en estos datos), y un documento no preservado no se "abre".
 */

const featured = data.featuredCredential;

/** Texto declarado del curso destacado, tal como lo analizó Scope. */
export const FEATURED_SOURCE_LINES: string[] = [
  featured.description,
  ...featured.credentialSubject.learningOutcomes.filter((line) => line.startsWith('•'))
];

export type TraceSource =
  | { kind: 'full-text'; lines: string[]; excerpt: string }
  | {
      kind: 'fragment';
      origin: 'TEXT' | 'DOCUMENT';
      before: string;
      excerpt: string;
      after: string;
      page: number | null;
    };

export type TraceCredential = {
  title: string;
  issuer: string;
  type: string;
  inWallet: boolean;
  isFeatured: boolean;
  hasAnalysis: boolean;
};

export type Trace = {
  requirement: { index: number; id: string; text: string; finalState: string };
  evidenceIndex: number;
  excerpt: string;
  credential: TraceCredential;
  source: TraceSource;
};

const clean = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

export function buildTrace(requirementIndex: number, evidenceIndex: number): Trace | null {
  const result = data.reasoning.results[requirementIndex];
  const evidence = result?.evidence[evidenceIndex];
  if (!result || !evidence) return null;

  const wallet = data.wallet.find((item) => item.title === evidence.credentialTitle);
  const isFeatured = evidence.credentialTitle === featured.title;
  const inFeaturedText = isFeatured && FEATURED_SOURCE_LINES.some((line) => line.includes(evidence.excerpt));

  const source: TraceSource = inFeaturedText
    ? { kind: 'full-text', lines: FEATURED_SOURCE_LINES, excerpt: evidence.excerpt }
    : {
        kind: 'fragment',
        origin: evidence.sourceKind === 'DOCUMENT' ? 'DOCUMENT' : 'TEXT',
        before: clean(evidence.contextBefore),
        excerpt: evidence.excerpt,
        after: clean(evidence.contextAfter),
        page: evidence.pageNumber ?? null
      };

  return {
    requirement: { index: requirementIndex, id: result.id, text: result.text, finalState: result.finalState },
    evidenceIndex,
    excerpt: evidence.excerpt,
    credential: {
      title: evidence.credentialTitle,
      issuer: evidence.issuerName,
      type: evidence.credentialType,
      inWallet: Boolean(wallet),
      isFeatured,
      hasAnalysis: Boolean(wallet?.hasAnalysis)
    },
    source
  };
}

/** Requisitos (por índice) que citaron un fragmento exacto del curso destacado. */
export function requirementsCitingExcerpt(excerpt: string): { index: number; supported: boolean }[] {
  return data.reasoning.results.flatMap((result, index) =>
    result.evidence.some((evidence) => evidence.credentialTitle === featured.title && evidence.excerpt === excerpt)
      ? [{ index, supported: result.finalState === 'SUPPORTED' }]
      : []
  );
}
