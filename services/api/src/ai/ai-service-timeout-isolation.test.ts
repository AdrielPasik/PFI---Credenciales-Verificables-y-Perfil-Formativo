import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { AiServiceClient } from './ai-service.client';
import { AiServiceClientError } from './ai-service.types';

test('el timeout local no confirma la finalizacion remota ni reintenta', async () => {
  const originalFetch = globalThis.fetch;
  const previous = { base: process.env.AI_SERVICE_BASE_URL, timeout: process.env.AI_SERVICE_TIMEOUT_MS, auth: process.env.AI_SERVICE_AUTH_MODE };
  process.env.AI_SERVICE_BASE_URL = 'http://127.0.0.1:1';
  process.env.AI_SERVICE_TIMEOUT_MS = '25';
  process.env.AI_SERVICE_AUTH_MODE = 'none';
  let requests = 0;
  let remoteFinished = false;
  let finishRemote!: () => void;
  const remote = new Promise<void>(resolve => { finishRemote = () => { remoteFinished = true; resolve(); }; });
  globalThis.fetch = ((_input: unknown, init?: RequestInit) => {
    requests++;
    return new Promise<Response>((resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')), { once: true });
      void remote.then(() => resolve(new Response(JSON.stringify({ status: 'ok', service: 'fixture' }))));
    });
  }) as typeof fetch;
  try {
    await assert.rejects(new AiServiceClient().getHealth(), (error: unknown) => error instanceof AiServiceClientError && error.code === 'timeout');
    assert.equal(requests, 1);
    assert.equal(remoteFinished, false);
    finishRemote();
    await remote;
    assert.equal(remoteFinished, true);
    assert.equal(requests, 1);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries({ AI_SERVICE_BASE_URL: previous.base, AI_SERVICE_TIMEOUT_MS: previous.timeout, AI_SERVICE_AUTH_MODE: previous.auth })) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('el cliente acepta una respuesta que llega antes del timeout', async () => {
  const originalFetch = globalThis.fetch;
  const previous = { base: process.env.AI_SERVICE_BASE_URL, timeout: process.env.AI_SERVICE_TIMEOUT_MS, auth: process.env.AI_SERVICE_AUTH_MODE };
  process.env.AI_SERVICE_BASE_URL = 'http://127.0.0.1:1';
  process.env.AI_SERVICE_TIMEOUT_MS = '1000';
  process.env.AI_SERVICE_AUTH_MODE = 'none';
  globalThis.fetch = (async () => new Response(JSON.stringify({ status: 'ok', service: 'fixture' }))) as typeof fetch;
  try {
    assert.deepEqual(await new AiServiceClient().getHealth(), { status: 'ok', service: 'fixture' });
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries({ AI_SERVICE_BASE_URL: previous.base, AI_SERVICE_TIMEOUT_MS: previous.timeout, AI_SERVICE_AUTH_MODE: previous.auth })) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});
