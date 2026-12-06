import { Prisma, ReasoningRunStatus } from '@prisma/client';

export async function holderHasCompetingExecution(tx: Prisma.TransactionClient, reasoningRunId: string): Promise<boolean | null> {
  const objectives = await tx.$queryRaw<Array<{ id: string; ownerUserId: string }>>(
    Prisma.sql`SELECT o."id", r."ownerUserId" FROM "Objective" o JOIN "ReasoningRun" r ON r."objectiveId" = o."id" WHERE r."id" = ${reasoningRunId} FOR UPDATE OF o`
  );
  if (objectives.length === 0) return null;
  const { id: objectiveId, ownerUserId } = objectives[0];
  const other = await tx.reasoningRun.findFirst({
    where: { id: { not: reasoningRunId }, objectiveId, ownerUserId,
      OR: [{ status: ReasoningRunStatus.running }, { operationalAttempts: { some: { status: { in: ['active', 'uncertain'] } } } }] },
    select: { id: true }
  });
  return other !== null;
}
