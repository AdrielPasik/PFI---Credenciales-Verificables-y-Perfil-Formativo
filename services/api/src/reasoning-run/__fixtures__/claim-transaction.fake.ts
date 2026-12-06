/** Doble transaccional para pruebas unitarias; la exclusion real se prueba en PostgreSQL. */
export function attachClaimTransaction<T extends object>(
  prisma: T,
  getRun: () => Record<string, any> | null
): T {
  const attempts: Array<Record<string, any>> = [];
  let tail: Promise<void> = Promise.resolve();
  Object.assign(prisma, {
    $transaction: async (operation: (tx: any) => Promise<unknown>) => {
      const previous = tail;
      let unlock!: () => void;
      tail = new Promise<void>(resolve => { unlock = resolve; });
      await previous;
      try {
        const tx = {
          ...prisma,
          $queryRaw: async (sql: { values: unknown[]; sql: string }) => {
            if (sql.sql.includes('JOIN "ReasoningRun"')) {
              const run = getRun();
              return run && run.id === sql.values[0] ? [{ id: run.objectiveId ?? 'objective-1', ownerUserId: run.ownerUserId ?? 'owner-1' }] : [];
            }
            if (sql.sql.includes('"F3ExecutionAttempt"')) {
              const [id, runId, ownerId, generation] = sql.values;
              return attempts.filter(a => a.id === id && (a.reasoningRunId === runId || a.verificationRunId === runId) && a.ownerId === ownerId && a.generation === generation && a.status === 'active').map(a => ({ id: a.id }));
            }
            const run = getRun();
            return run && run.id === sql.values[0]
              ? [{ status: run.status, failureCode: run.failureCode, hasResult: run.resultArtifact != null, startedAt: run.startedAt }]
              : [];
          },
          reasoningRun: { ...(prisma as any).reasoningRun, findFirst: async () => null },
          f3ExecutionAttempt: {
            findFirst: async ({ where }: any) => attempts.find(a => (a.reasoningRunId === where.reasoningRunId && where.reasoningRunId !== undefined || a.verificationRunId === where.verificationRunId && where.verificationRunId !== undefined) && ['active', 'uncertain'].includes(a.status)) ?? null,
            aggregate: async ({ where }: any) => ({ _max: { generation: Math.max(0, ...attempts.filter(a => (where.reasoningRunId !== undefined && a.reasoningRunId === where.reasoningRunId) || (where.verificationRunId !== undefined && a.verificationRunId === where.verificationRunId)).map(a => a.generation)) } }),
            create: async ({ data }: any) => { attempts.push({ ...data }); return data; },
            updateMany: async ({ where, data }: any) => {
              const attempt = attempts.find(a => Object.entries(where).every(([key, value]) => a[key] === value));
              if (!attempt) return { count: 0 };
              Object.assign(attempt, data);
              return { count: 1 };
            }
          }
        };
        return await operation(tx);
      } finally {
        unlock();
      }
    }
  });
  return prisma;
}
