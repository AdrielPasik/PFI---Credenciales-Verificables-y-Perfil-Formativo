/**
 * Claim exclusiva de ejecución de un ReasoningRun — slice F3.6.
 *
 * PROBLEMA. Antes de que F3.7 exponga un disparador de usuario hace falta que
 * valga:
 *
 *     SINGLE_ACTIVE_ORCHESTRATOR_PER_RUN
 *
 *     a lo sumo UN orquestador activo puede comprar observaciones del proveedor
 *     para un ReasoningRun dado
 *
 * No alcanza con que la escritura final sea única: dos llamantes que observan
 * `pending` y ambos ejecutan gastan DOS veces las llamadas al proveedor aunque
 * después sólo una gane el CAS final. La exclusión tiene que ocurrir ANTES de la
 * primera llamada.
 *
 * La adquisicion bloquea la fila del run y crea su intento en una transaccion.
 * Una claim abierta o incierta impide otra adquisicion. El heartbeat vencido no
 * demuestra la finalizacion remota y no autoriza un nuevo intento.
 *
 * El token persistido todavia no protege las escrituras posteriores: conectar el
 * fencing y cerrar los intentos al finalizar requiere una intervencion separada.
 */

import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Prisma, ReasoningRunStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { REASONING_RUN_TABLE, holderReasoningRunTable, type ReasoningRunTable } from './reasoning-run-table';
import { holderHasCompetingExecution } from './holder-execution-exclusion';

/**
 * Testigo de que ESTA ejecución ganó el CAS.
 *
 * NO ES UN BOOLEAN DE CONFIANZA. Un `claimed=true` que el llamante arma solo no
 * prueba nada; esto sólo se obtiene volviendo `running` la fila, que es una
 * transición que exactamente un llamante puede hacer.
 *
 * La garantía REAL vive en la base, no en el tipo: una etapa ejecutada bajo claim
 * exige `status = running`, y la fila sólo llega a `running` por este CAS. Aunque
 * alguien fabricara el objeto, no conseguiría que la etapa escriba: se encontraría
 * con una fila `pending` y fallaría por no elegible. El tipo documenta la
 * frontera; la base la hace cumplir.
 */
export class ReasoningRunExecutionClaim {
  private constructor(
    public readonly reasoningRunId: string,
    /** Primer intento productivo del run, no el de este intento. */
    public readonly startedAt: Date,
    public readonly product: 'HOLDER' | 'VERIFIER',
    public readonly attemptId: string,
    public readonly ownerId: string,
    public readonly generation: number
  ) {}

  /** @internal Sólo `ReasoningRunExecutionClaimService` posee el token. */
  public static mint(
    token: symbol,
    reasoningRunId: string,
    startedAt: Date,
    product: 'HOLDER' | 'VERIFIER' = 'HOLDER',
    attemptId = '',
    ownerId = '',
    generation = 0
  ): ReasoningRunExecutionClaim {
    if (token !== MINT_TOKEN) {
      throw new Error('reasoning_run_execution_claim_cannot_be_forged');
    }
    return new ReasoningRunExecutionClaim(reasoningRunId, startedAt, product, attemptId, ownerId, generation);
  }
}

/** Privado del módulo: no se exporta, así que nadie más puede acuñar una claim. */
const MINT_TOKEN = Symbol('reasoning_run_execution_claim_mint');

/**
 * El estado que la fila debe tener para que una etapa pueda leer y escribir.
 *
 * SIN CLAIM la etapa conserva EXACTAMENTE su semántica anterior: `pending`. Los
 * entrypoints directos de F3.3/F3.4/F3.5 siguen siendo lo que eran, y sus tests
 * congelados siguen valiendo. La guarda no se ensancha globalmente: se desplaza
 * sólo para quien probó ser el dueño.
 */
export function eligibleRunStatusFor(
  claim: ReasoningRunExecutionClaim | undefined
): ReasoningRunStatus {
  return claim === undefined
    ? ReasoningRunStatus.pending
    : ReasoningRunStatus.running;
}

/** Desenlace del intento de reclamar. */
export type ClaimOutcome =
  | { readonly kind: 'CLAIMED'; readonly claim: ReasoningRunExecutionClaim }
  /** Otro orquestador tiene la claim, o el run ya no es reclamable. */
  | { readonly kind: 'NOT_CLAIMABLE'; readonly status: ReasoningRunStatus }
  | { readonly kind: 'RUN_NOT_FOUND' };

@Injectable()
export class ReasoningRunExecutionClaimService {
  private readonly table: ReasoningRunTable;

  public constructor(
    private readonly prisma: PrismaService,
    @Optional() @Inject(REASONING_RUN_TABLE) table?: ReasoningRunTable
  ) {
    this.table = table ?? holderReasoningRunTable(prisma);
  }

  /**
   * CAS `pending → running`. Exactamente un llamante concurrente gana.
   *
   * `failureCode: null` entra en la condición: un run que ya falló no vuelve a
   * ejecutarse aunque alguien lo dejara en `pending`.
   *
   * `startedAt` se fija SÓLO si está vacío, para que un reintento técnico del
   * mismo run no reescriba cuándo empezó realmente.
   */
  public async claim(reasoningRunId: string): Promise<ClaimOutcome> {
    const claimedAt = new Date();
    const product = this.table.kind === 'verification' ? 'VERIFIER' : 'HOLDER';
    const tableName = product === 'HOLDER' ? Prisma.raw('"ReasoningRun"') : Prisma.raw('"VerificationRun"');
    const attemptId = randomUUID();
    const ownerId = randomUUID();
    return this.prisma.$transaction(async tx => {
      if (product === 'HOLDER') {
        const competing = await holderHasCompetingExecution(tx, reasoningRunId);
        if (competing === null) return { kind: 'RUN_NOT_FOUND' } as const;
        if (competing) return { kind: 'NOT_CLAIMABLE', status: ReasoningRunStatus.running } as const;
      }
      const rows = await tx.$queryRaw<Array<{ status: ReasoningRunStatus; failureCode: string | null; hasResult: boolean; startedAt: Date | null }>>(
        Prisma.sql`SELECT "status", "failureCode", ("resultArtifact" IS NOT NULL) AS "hasResult", "startedAt" FROM ${tableName} WHERE "id" = ${reasoningRunId} FOR UPDATE`
      );
      if (rows.length === 0) return { kind: 'RUN_NOT_FOUND' } as const;
      const run = rows[0];
      const scope = product === 'HOLDER' ? { reasoningRunId } : { verificationRunId: reasoningRunId };
      const active = await tx.f3ExecutionAttempt.findFirst({ where: { ...scope, status: { in: ['active', 'uncertain'] } }, select: { id: true } });
      if (run.status !== ReasoningRunStatus.pending || run.failureCode !== null || run.hasResult || active !== null) return { kind: 'NOT_CLAIMABLE', status: run.status } as const;
      const previous = await tx.f3ExecutionAttempt.aggregate({ where: scope, _max: { generation: true } });
      const generation = (previous._max.generation ?? 0) + 1;
      await tx.f3ExecutionAttempt.create({ data: { id: attemptId, ...scope, ownerId, generation, status: 'active', startedAt: claimedAt, heartbeatAt: claimedAt } });
      const update = { where: { id: reasoningRunId, status: ReasoningRunStatus.pending, failureCode: null, resultArtifact: { equals: Prisma.DbNull } }, data: { status: ReasoningRunStatus.running, startedAt: run.startedAt ?? claimedAt } };
      const won = product === 'HOLDER' ? await tx.reasoningRun.updateMany(update) : await tx.verificationRun.updateMany(update);
      if (won.count !== 1) throw new Error('execution_claim_transition_failed');
      return { kind: 'CLAIMED', claim: ReasoningRunExecutionClaim.mint(MINT_TOKEN, reasoningRunId, run.startedAt ?? claimedAt, product, attemptId, ownerId, generation) } as const;
    });
  }

  /**
   * Registra incertidumbre sin devolver el run a `pending`.
   * Se conserva el nombre historico para no alterar los llamadores existentes.
   */
  public async releaseForRetry(
    claim: ReasoningRunExecutionClaim
  ): Promise<void> {
    const product = this.table.kind === 'verification' ? 'VERIFIER' : 'HOLDER';
    if (claim.product !== product || !claim.attemptId || !claim.ownerId || !Number.isInteger(claim.generation) || claim.generation < 1) {
      throw new Error('execution_claim_identity_invalid');
    }
    const tableName = product === 'HOLDER' ? Prisma.raw('"ReasoningRun"') : Prisma.raw('"VerificationRun"');
    await this.prisma.$transaction(async tx => {
      const runs = await tx.$queryRaw<Array<{ status: ReasoningRunStatus }>>(
        Prisma.sql`SELECT "status" FROM ${tableName} WHERE "id" = ${claim.reasoningRunId} FOR UPDATE`
      );
      if (runs.length !== 1 || runs[0].status !== ReasoningRunStatus.running) throw new Error('execution_claim_no_longer_owned');
      const scope = product === 'HOLDER' ? { reasoningRunId: claim.reasoningRunId } : { verificationRunId: claim.reasoningRunId };
      const changed = await tx.f3ExecutionAttempt.updateMany({
        where: { id: claim.attemptId, ownerId: claim.ownerId, generation: claim.generation, status: 'active', ...scope },
        data: { status: 'uncertain', uncertaintyCode: 'remote_state_unknown' }
      });
      if (changed.count !== 1) throw new Error('execution_claim_no_longer_owned');
    });
  }

  /**
   * Transición terminal del run reclamado.
   *
   * Condicional sobre `running` + sin fallo + sin resultado: un éxito final ya
   * persistido nunca puede ser degradado a `failed` por un fallo tardío.
   */
  public async failClaimed(
    claim: ReasoningRunExecutionClaim,
    failureCode: string
  ): Promise<void> {
    const product = this.table.kind === 'verification' ? 'VERIFIER' : 'HOLDER';
    if (claim.product !== product || !claim.attemptId || !claim.ownerId || !Number.isInteger(claim.generation) || claim.generation < 1) throw new Error('execution_claim_identity_invalid');
    const tableName = product === 'HOLDER' ? Prisma.raw('"ReasoningRun"') : Prisma.raw('"VerificationRun"');
    await this.prisma.$transaction(async tx => {
      const runs = await tx.$queryRaw<Array<{ status: ReasoningRunStatus }>>(
        Prisma.sql`SELECT "status" FROM ${tableName} WHERE "id" = ${claim.reasoningRunId} FOR UPDATE`
      );
      if (runs.length !== 1 || runs[0].status !== ReasoningRunStatus.running) throw new Error('execution_claim_no_longer_owned');
      const scope = product === 'HOLDER' ? { reasoningRunId: claim.reasoningRunId } : { verificationRunId: claim.reasoningRunId };
      const finishedAt = new Date();
      const attempt = await tx.f3ExecutionAttempt.updateMany({
        where: { id: claim.attemptId, ownerId: claim.ownerId, generation: claim.generation, status: 'active', ...scope },
        data: { status: 'failed', finishedAt }
      });
      if (attempt.count !== 1) throw new Error('execution_claim_no_longer_owned');
      const update = { where: { id: claim.reasoningRunId, status: ReasoningRunStatus.running, failureCode: null, resultArtifact: { equals: Prisma.DbNull } }, data: { status: ReasoningRunStatus.failed, failureCode, failedAt: finishedAt } };
      const run = product === 'HOLDER' ? await tx.reasoningRun.updateMany(update) : await tx.verificationRun.updateMany(update);
      if (run.count !== 1) throw new Error('execution_claim_transition_failed');
    });
  }
}
