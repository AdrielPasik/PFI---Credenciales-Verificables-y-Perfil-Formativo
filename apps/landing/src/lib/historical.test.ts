import { describe, expect, it } from 'vitest';

import data from '@/data/landing-data.json';
import { addressFromJwk, recoverSigner, scopeProofV1Envelope } from '@/lib/scope-crypto';

describe('credencial real: autoría con el DID Document archivado', () => {
  it('la firma original corresponde a la clave publicada por el emisor', () => {
    const verification = data.historicalVerification;
    const envelope = scopeProofV1Envelope(verification.proof.verificationMethod, verification.canonicalHash);
    const signer = recoverSigner(envelope, verification.proof.proofValue);
    const published = addressFromJwk(verification.issuerDidDocument.verificationMethod[0].publicKeyJwk);
    expect(signer).toBe(published);
  });
});
