import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ReasoningRunExecutionClaimService } from './reasoning-run-execution-claim.service';
import { verificationRunTable } from './reasoning-run-table';
import { ReasoningRunArtifactSlotService } from './reasoning-run-artifact-slot.service';
import { ReasoningRunExecutionService } from './reasoning-run-execution.service';
import { validExecutionMetadata, validObjectiveAnalysis, validEvidenceUnits, validResult } from './__fixtures__/reasoning-run-artifacts.fixture';

const snapshot = {
  schemaVersion: 'objective_definition_v1', objectiveType: 'EMPLOYMENT',
  objectiveContext: 'Backend Developer Junior',
  source: { inputType: 'DIRECT_STRUCTURED_INPUT', originalText: null },
  requirements: [{ requirementId: 'req_01', order: 1,
    requirementText: 'Requisito 1: APIs REST nivel intermedio en backend',
    provenance: { kind: 'DIRECT_STRUCTURED_INPUT', sourceQuote: null }, qualifiers: [] }]
};

test('PostgreSQL serializa la claim persistente para ambos productos', async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  assert.equal(process.env.SCOPE_F3_ISOLATED_TEST, '1');
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.port, '55441');
  assert.equal(url.pathname, '/scope_f3_engine_test');
  assert.equal(url.username, 'scope_test');
  const a = new PrismaClient();
  const b = new PrismaClient();
  try {
    const identity = await a.$queryRaw<Array<{db: string; username: string}>>`SELECT current_database() AS db, current_user AS username`;
    assert.deepEqual(identity, [{ db: 'scope_f3_engine_test', username: 'scope_test' }]);
    const user = await a.user.create({ data: { email: `f3-claim-${randomUUID()}@example.invalid` } });
    const objective = await a.objective.create({ data: { ownerUserId: user.id, objectiveType: 'EMPLOYMENT', title: 'Prueba aislada', definition: {} } });
    const sharedObjective = await a.objective.create({ data: { ownerUserId: user.id, objectiveType: 'EMPLOYMENT', title: 'Exclusion entre runs', definition: {} } });
    const first = await a.reasoningRun.create({ data: { ownerUserId: user.id, objectiveId: sharedObjective.id, objectiveDefinitionSnapshot: {}, objectiveTitleSnapshot: 'Primero' } });
    const second = await a.reasoningRun.create({ data: { ownerUserId: user.id, objectiveId: sharedObjective.id, objectiveDefinitionSnapshot: {}, objectiveTitleSnapshot: 'Segundo' } });
    const firstService = new ReasoningRunExecutionClaimService(a as unknown as PrismaService);
    const secondService = new ReasoningRunExecutionClaimService(b as unknown as PrismaService);
    const competing = await Promise.all([firstService.claim(first.id), secondService.claim(second.id)]);
    const firstWinner = competing.find(x => x.kind === 'CLAIMED');
    assert.equal(competing.filter(x => x.kind === 'CLAIMED').length, 1);
    assert.equal(competing.filter(x => x.kind === 'NOT_CLAIMABLE').length, 1);
    if (!firstWinner || firstWinner.kind !== 'CLAIMED') throw new Error('Claim compartida ausente');
    await firstService.releaseForRetry(firstWinner.claim);
    const loserId = firstWinner.claim.reasoningRunId === first.id ? second.id : first.id;
    assert.equal((await secondService.claim(loserId)).kind, 'NOT_CLAIMABLE');
    const holder = await a.reasoningRun.create({ data: { ownerUserId: user.id, objectiveId: objective.id, objectiveDefinitionSnapshot: snapshot, objectiveTitleSnapshot: 'Prueba aislada' } });
    const grant = await a.sharingGrant.create({ data: { userId: user.id, scope: 'profile', tokenHash: randomUUID() } });
    const request = await a.verificationRequest.create({ data: { sharingGrantId: grant.id, requestTokenHash: randomUUID(), rawObjectiveText: 'Prueba aislada', objectiveType: 'EMPLOYMENT', expiresAt: new Date(Date.now() + 3600000) } });
    const verifier = await a.verificationRun.create({ data: { verificationRequestId: request.id, sharingGrantId: grant.id, policyVersionSnapshot: 1, objectiveDefinitionSnapshot: snapshot } });
    for (const kind of ['holder', 'verification'] as const) {
      const id = kind === 'holder' ? holder.id : verifier.id;
      const make = (client: PrismaClient) => new ReasoningRunExecutionClaimService(client as unknown as PrismaService, kind === 'verification' ? verificationRunTable(client) : undefined);
      const outcomes = await Promise.all([make(a).claim(id), make(b).claim(id)]);
      const won = outcomes.filter(o => o.kind === 'CLAIMED');
      assert.equal(won.length, 1);
      assert.equal(outcomes.filter(o => o.kind === 'NOT_CLAIMABLE').length, 1);
      const winner = won[0];
      assert.equal(winner.kind, 'CLAIMED');
      if (winner.kind !== 'CLAIMED') throw new Error('Claim ausente');
      assert.equal(winner.claim.product, kind === 'holder' ? 'HOLDER' : 'VERIFIER');
      assert.equal(winner.claim.generation, 1);
      const attempts = await a.f3ExecutionAttempt.findMany({ where: kind === 'holder' ? { reasoningRunId: id } : { verificationRunId: id } });
      assert.equal(attempts.length, 1);
      assert.equal(attempts[0].status, 'active');
      assert.equal(attempts[0].id, winner.claim.attemptId);
      const run = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id } });
      assert.equal(run.status, 'running');
      assert.equal(run.resultArtifact, null);
      const table = kind === 'verification' ? verificationRunTable(a) : undefined;
      const slots = new ReasoningRunArtifactSlotService(a as unknown as PrismaService, table);
      const evidence = validEvidenceUnits();
      evidence.sources = [];
      evidence.evidenceUnits = [];
      evidence.preparation.evidenceUnitIds = [];
      evidence.preparation.sourceObservabilityFacts = [];
      evidence.validations = [];
      await slots.fillObjectiveAnalysisArtifact(id, validObjectiveAnalysis(), winner.claim);
      await slots.fillEvidenceUnitsArtifact(id, evidence, undefined, winner.claim);
      await slots.fillExecutionMetadata(id, validExecutionMetadata(), winner.claim);
      await a.f3ExecutionAttempt.update({ where: { id: attempts[0].id }, data: { ownerId: randomUUID() } });
      await assert.rejects(() => slots.fillObjectiveAnalysisArtifact(id, validObjectiveAnalysis(), winner.claim),
        (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      await assert.rejects(() => slots.fillEvidenceUnitsArtifact(id, evidence, undefined, winner.claim),
        (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      await assert.rejects(() => slots.fillExecutionMetadata(id, validExecutionMetadata(), winner.claim),
        (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      await a.f3ExecutionAttempt.update({ where: { id: attempts[0].id }, data: { ownerId: winner.claim.ownerId } });
      await make(a).releaseForRetry(winner.claim);
      const uncertain = await a.f3ExecutionAttempt.findUniqueOrThrow({ where: { id: attempts[0].id } });
      assert.equal(uncertain.status, 'uncertain');
      assert.equal(uncertain.uncertaintyCode, 'remote_state_unknown');
      const stillRunning = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id } });
      assert.equal(stillRunning.status, 'running');
      assert.equal((await make(b).claim(id)).kind, 'NOT_CLAIMABLE');
      if (kind === 'holder') await a.reasoningRun.update({ where: { id }, data: { status: 'pending' } });
      else await a.verificationRun.update({ where: { id }, data: { status: 'pending' } });
      assert.equal((await make(b).claim(id)).kind, 'NOT_CLAIMABLE');
      assert.equal(await a.f3ExecutionAttempt.count({ where: kind === 'holder' ? { reasoningRunId: id } : { verificationRunId: id } }), 1);
      const nextRequest = kind === 'verification'
        ? await a.verificationRequest.create({ data: { sharingGrantId: grant.id, requestTokenHash: randomUUID(), rawObjectiveText: 'Prueba terminal', objectiveType: 'EMPLOYMENT', expiresAt: new Date(Date.now() + 3600000) } })
        : null;
      const terminalObjective = kind === 'holder' ? await a.objective.create({ data: { ownerUserId: user.id, objectiveType: 'EMPLOYMENT', title: 'Prueba terminal', definition: {} } }) : null;
      const terminal = kind === 'holder'
        ? await a.reasoningRun.create({ data: { ownerUserId: user.id, objectiveId: terminalObjective!.id, objectiveDefinitionSnapshot: {}, objectiveTitleSnapshot: 'Prueba terminal' } })
        : await a.verificationRun.create({ data: { verificationRequestId: nextRequest!.id, sharingGrantId: grant.id, policyVersionSnapshot: 1, objectiveDefinitionSnapshot: {} } });
      const terminalClaim = await make(a).claim(terminal.id);
      assert.equal(terminalClaim.kind, 'CLAIMED');
      if (terminalClaim.kind !== 'CLAIMED') throw new Error('Claim terminal ausente');
      await a.f3ExecutionAttempt.update({ where: { id: terminalClaim.claim.attemptId }, data: { ownerId: randomUUID() } });
      await assert.rejects(() => make(b).failClaimed(terminalClaim.claim, 'fixture_failure'), /execution_claim_no_longer_owned/);
      const unchanged = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id: terminal.id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id: terminal.id } });
      assert.equal(unchanged.status, 'running');
      await a.f3ExecutionAttempt.update({ where: { id: terminalClaim.claim.attemptId }, data: { ownerId: terminalClaim.claim.ownerId } });
      await make(a).failClaimed(terminalClaim.claim, 'fixture_failure');
      const closedRun = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id: terminal.id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id: terminal.id } });
      const closedAttempt = await a.f3ExecutionAttempt.findUniqueOrThrow({ where: { id: terminalClaim.claim.attemptId } });
      assert.equal(closedRun.status, 'failed');
      assert.equal(closedAttempt.status, 'failed');
      assert.ok(closedAttempt.finishedAt);

      const finalRequest = kind === 'verification'
        ? await a.verificationRequest.create({ data: { sharingGrantId: grant.id, requestTokenHash: randomUUID(), rawObjectiveText: 'Finalizacion', objectiveType: 'EMPLOYMENT', expiresAt: new Date(Date.now() + 3600000) } })
        : null;
      const artifacts = { objectiveDefinitionSnapshot: snapshot, objectiveAnalysisArtifact: validObjectiveAnalysis(), evidenceUnitsArtifact: validEvidenceUnits() };
      const finalObjective = kind === 'holder' ? await a.objective.create({ data: { ownerUserId: user.id, objectiveType: 'EMPLOYMENT', title: 'Finalizacion', definition: {} } }) : null;
      const finalRun = kind === 'holder'
        ? await a.reasoningRun.create({ data: { ownerUserId: user.id, objectiveId: finalObjective!.id, objectiveTitleSnapshot: 'Finalizacion', ...artifacts } })
        : await a.verificationRun.create({ data: { verificationRequestId: finalRequest!.id, sharingGrantId: grant.id, policyVersionSnapshot: 1, ...artifacts } });
      const finalClaim = await make(a).claim(finalRun.id);
      assert.equal(finalClaim.kind, 'CLAIMED');
      if (finalClaim.kind !== 'CLAIMED') throw new Error('Claim final ausente');
      const finalTable = kind === 'verification' ? verificationRunTable(a) : undefined;
      const finalSlots = new ReasoningRunArtifactSlotService(a as unknown as PrismaService, finalTable);
      const engine = new ReasoningRunExecutionService(a as unknown as PrismaService, make(a), finalSlots, null as any, null as any, null as any, finalTable);
      const finalize = (engine as any).finalize.bind(engine);
      await assert.rejects(() => finalize({ ...finalClaim.claim, ownerId: randomUUID() }, validResult()), (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      await a.f3ExecutionAttempt.update({ where: { id: finalClaim.claim.attemptId }, data: { status: 'uncertain' } });
      await assert.rejects(() => finalize(finalClaim.claim, validResult()), (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      await a.f3ExecutionAttempt.update({ where: { id: finalClaim.claim.attemptId }, data: { status: 'active' } });
      for (const phase of ['before', 'after'] as const) {
      const intercepted = new Proxy(a, { get(target, property) {
        if (property === '$transaction') return (operation: (tx: any) => Promise<unknown>) => target.$transaction(tx => operation(new Proxy(tx, { get(inner, key) {
          if (key === 'f3ExecutionAttempt') return new Proxy(inner.f3ExecutionAttempt, { get(delegate, method) {
            if (method === 'updateMany') return async (args: any) => {
              if (phase === 'after') await delegate.updateMany(args);
              throw new Error('injected_attempt_close_failure');
            };
            return Reflect.get(delegate, method);
          } });
          return Reflect.get(inner, key);
        } })));
        return Reflect.get(target, property);
      } });
      const faultEngine = new ReasoningRunExecutionService(intercepted as unknown as PrismaService, make(a), finalSlots, null as any, null as any, null as any, finalTable);
      await assert.rejects(() => (faultEngine as any).finalize(finalClaim.claim, validResult()), /injected_attempt_close_failure/);
      const rolledBack = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id: finalRun.id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id: finalRun.id } });
      assert.equal(rolledBack.status, 'running');
      assert.equal(rolledBack.resultArtifact, null);
      assert.equal((await a.f3ExecutionAttempt.findUniqueOrThrow({ where: { id: finalClaim.claim.attemptId } })).status, 'active');
      }
      await finalize(finalClaim.claim, validResult());
      const completed = kind === 'holder' ? await a.reasoningRun.findUniqueOrThrow({ where: { id: finalRun.id } }) : await a.verificationRun.findUniqueOrThrow({ where: { id: finalRun.id } });
      assert.equal(completed.status, 'completed');
      assert.ok(completed.completedAt);
      assert.ok(completed.resultArtifact);
      const finished = await a.f3ExecutionAttempt.findUniqueOrThrow({ where: { id: finalClaim.claim.attemptId } });
      assert.equal(finished.status, 'completed');
      assert.ok(finished.finishedAt);
      await assert.rejects(() => finalize(finalClaim.claim, validResult()), (error: any) => error.code === 'EXECUTION_OWNERSHIP_LOST');
      assert.equal((await engine.executeReasoningRun(finalRun.id)).executed, false);
    }
  } finally {
    await a.$disconnect();
    await b.$disconnect();
  }
});
