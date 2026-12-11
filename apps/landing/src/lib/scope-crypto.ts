/**
 * Port para el navegador del contrato criptográfico real de Scope.
 *
 * Reproduce byte a byte:
 *   - `canon_v2` de services/api/src/credentials/credential-hashing.service.ts;
 *   - el envelope `scope-proof-v1` de services/api/src/credentials/scope-proof-v1.ts;
 *   - la verificación EIP-191 de services/api/src/verification/credential-authenticity.verifier.ts.
 * Se valida contra el vector oficial del repositorio (ver scope-crypto.test.ts).
 * No contiene ni usa ninguna clave privada.
 */
import { keccak_256 } from '@noble/hashes/sha3';
import { sha256 } from '@noble/hashes/sha256';
import { Signature } from '@noble/secp256k1';

type Json = Record<string, unknown>;

export interface CanonInput {
  credentialId: string;
  schemaVersion: string;
  type: string;
  issuerDid: string;
  subjectDid: string;
  title: string;
  description: string | null;
  issuedAt: string;
  hours: number | null;
  credentialSubject: Json;
}

const encoder = new TextEncoder();

function normalizeOptionalString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const normalized = String(value).normalize('NFKC').trim().replace(/\s+/g, ' ');
  return normalized.length > 0 ? normalized : null;
}

function normalizeRequiredString(value: unknown, field: string): string {
  const normalized = normalizeOptionalString(value);
  if (!normalized) throw new Error(`Falta ${field}.`);
  return normalized;
}

const lexicographic = (left: string, right: string) => (left < right ? -1 : left > right ? 1 : 0);

function normalizeStringArray(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  const list = Array.isArray(value) ? value : [value];
  return list
    .map((entry) => normalizeOptionalString(entry))
    .filter((entry): entry is string => entry !== null)
    .sort(lexicographic);
}

function pick(source: Json, keys: string[]): unknown {
  for (const key of keys) if (key in source) return source[key];
  return undefined;
}

function normalizeDateTime(value: string): string {
  const date = new Date(value);
  date.setUTCMilliseconds(0);
  return date.toISOString().replace('.000Z', 'Z');
}

function sortRecursively(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortRecursively);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Json)
        .sort(([a], [b]) => lexicographic(a, b))
        .map(([key, entry]) => [key, sortRecursively(entry)])
    );
  }
  return value;
}

/** Proyección `canon_v2`: los campos que entran al hash, normalizados. */
export function canonV2Projection(input: CanonInput) {
  const subject = input.credentialSubject;
  return {
    credential_id: normalizeRequiredString(input.credentialId, 'credential.id'),
    credential_subject: {
      academic_period: normalizeOptionalString(pick(subject, ['academic_period', 'academicPeriod'])),
      achievement_name: normalizeOptionalString(pick(subject, ['achievement_name', 'achievementName'])),
      competencies: normalizeStringArray(pick(subject, ['competencies'])),
      completion_date: normalizeOptionalString(pick(subject, ['completion_date', 'completionDate'])),
      grade: normalizeOptionalString(pick(subject, ['grade'])),
      institution_name: normalizeOptionalString(pick(subject, ['institution_name', 'institutionName'])),
      skills: normalizeStringArray(pick(subject, ['skills']))
    },
    description: normalizeOptionalString(input.description),
    hours: input.hours === null ? null : input.hours.toFixed(2),
    issued_at: normalizeDateTime(input.issuedAt),
    issuer_did: normalizeRequiredString(input.issuerDid, 'issuer.did'),
    schema_version: normalizeRequiredString(input.schemaVersion, 'credential.schemaVersion'),
    subject_did: normalizeRequiredString(input.subjectDid, 'subject.did'),
    title: normalizeRequiredString(input.title, 'credential.title'),
    type: normalizeRequiredString(input.type, 'credential.type')
  };
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => {
  const clean = hex.replace(/^0x/, '');
  return Uint8Array.from(clean.match(/.{2}/g) ?? [], (pair) => parseInt(pair, 16));
};

export function canonicalJson(input: CanonInput): string {
  return JSON.stringify(sortRecursively(canonV2Projection(input)));
}

export function canonicalHash(input: CanonInput): string {
  return `0x${toHex(sha256(encoder.encode(canonicalJson(input))))}`;
}

/** Envelope firmado de `scope-proof-v1`: seis líneas LF, sin salto final. */
export function scopeProofV1Envelope(verificationMethod: string, hash: string): string {
  return [
    'scope-proof-v1',
    'proofPurpose=assertionMethod',
    `verificationMethod=${verificationMethod}`,
    'canonicalizationVersion=canon_v2',
    'hashAlgorithm=sha-256',
    `canonicalHash=${hash}`
  ].join('\n');
}

function eip191Digest(message: string): Uint8Array {
  const bytes = encoder.encode(message);
  const prefix = encoder.encode(`\x19Ethereum Signed Message:\n${bytes.length}`);
  const joined = new Uint8Array(prefix.length + bytes.length);
  joined.set(prefix);
  joined.set(bytes, prefix.length);
  return keccak_256(joined);
}

const addressFromUncompressed = (point: Uint8Array) => `0x${toHex(keccak_256(point.slice(1)).slice(-20))}`;

/** Dirección que firmó el envelope (EIP-191, firma compacta r||s||v). */
export function recoverSigner(envelope: string, proofValue: string): string {
  const bytes = fromHex(proofValue);
  const recovery = bytes[64] - 27;
  const signature = Signature.fromCompact(bytes.slice(0, 64)).addRecoveryBit(recovery);
  const point = signature.recoverPublicKey(eip191Digest(envelope));
  return addressFromUncompressed(point.toRawBytes(false));
}

const base64UrlToBytes = (value: string) => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
};

/** Dirección de la clave pública que publica el DID Document (JWK secp256k1). */
export function addressFromJwk(jwk: { x: string; y: string }): string {
  const point = new Uint8Array(65);
  point[0] = 4;
  point.set(base64UrlToBytes(jwk.x), 1);
  point.set(base64UrlToBytes(jwk.y), 33);
  return addressFromUncompressed(point);
}
