/**
 * Credencial de DEMOSTRACIÓN para la comprobación interactiva de integridad y firma.
 *
 * Es el vector oficial del repositorio (services/api/src/verification/__fixtures__/
 * verified-credential.fixture.ts), firmado con la clave pública de prueba "escalar 1"
 * (marcada DO NOT FUND). No es una credencial real ni usa claves de producción: se
 * presenta siempre como ejemplo.
 */
import type { CanonInput } from '@/lib/scope-crypto';

export const DEMO_ISSUER_DID = 'did:web:api.scopeedu.technology:did:issuers:3f2a7c18-5b94-4e61-9d0c-8a6f21b4e5d7';

export const demoCredential: CanonInput = {
  credentialId: '8d4b1f60-2c73-4a95-8e01-5f7a9b3d6c28',
  schemaVersion: 'credential_v2',
  type: 'course',
  issuerDid: DEMO_ISSUER_DID,
  subjectDid: 'did:web:api.scopeedu.technology:did:users:c41d8e92-7a35-4f08-b6e2-19d7c530a84b',
  title: '  Programación   Avanzada  ',
  description: 'Curso de programación orientada a objetos.',
  issuedAt: '2026-03-15T10:42:17.853Z',
  hours: 60,
  credentialSubject: {
    achievementName: 'Programación Avanzada',
    institution_name: 'Universidad Argentina de la Empresa (UADE)',
    skills: ['TypeScript', 'álgebra', 'Programación'],
    competencies: ['disẽno de software'],
    grade: '9',
    completionDate: '2026-03-10',
    academicPeriod: '2026-1C'
  }
};

export const demoProof = {
  verificationMethod: `${DEMO_ISSUER_DID}#assert-1`,
  canonicalHash: '0x9fa83bee0aac884aed8ea28e593d08a858418ac5c4cbca608b2bd37014b1cbca',
  proofValue:
    '0x59c5d2831ba95beeb568d98a99d4b4c4c4a0a714e63b3ce06aca16511a1f0532' +
    '21321abd6400ceb3875c05248cb3c32c41d29847aa65d2d71b17336fe662b4c31c'
};

/** JWK que publicaría el DID Document del emisor de ejemplo (clave pública de prueba). */
export const demoIssuerJwk = {
  x: 'eb5mfvncu6xVoGKVzocLBwKb_NstzijZWfKBWxb4F5g',
  y: 'SDradyajxGVdpPv8DhEIqP0XtEimhVQZnEfQj_sQ1Lg'
};
