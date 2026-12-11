import { describe, expect, it } from 'vitest';

import { demoCredential, demoIssuerJwk, demoProof } from '@/lib/demo-credential';
import { addressFromJwk, canonicalHash, recoverSigner, scopeProofV1Envelope } from '@/lib/scope-crypto';

// Valores del vector oficial del repositorio y de PUBLIC_TEST_KEY_ONE.
const TEST_KEY_ADDRESS = '0x7e5f4552091a69125d5dfcb7b8c2659029395bdf';

describe('port de canon_v2 y scope-proof-v1', () => {
  it('reproduce el hash canónico del vector oficial', () => {
    expect(canonicalHash(demoCredential)).toBe(demoProof.canonicalHash);
  });

  it('el envelope mide 288 bytes, como el del servidor', () => {
    const envelope = scopeProofV1Envelope(demoProof.verificationMethod, demoProof.canonicalHash);
    expect(new TextEncoder().encode(envelope).length).toBe(288);
  });

  it('recupera la dirección de la clave de prueba desde la firma', () => {
    const envelope = scopeProofV1Envelope(demoProof.verificationMethod, demoProof.canonicalHash);
    expect(recoverSigner(envelope, demoProof.proofValue)).toBe(TEST_KEY_ADDRESS);
  });

  it('la JWK publicada corresponde a la misma clave', () => {
    expect(addressFromJwk(demoIssuerJwk)).toBe(TEST_KEY_ADDRESS);
  });

  it('alterar un dato cambia el hash', () => {
    expect(canonicalHash({ ...demoCredential, hours: 80 })).not.toBe(demoProof.canonicalHash);
  });
});
