CREATE TABLE "F3ExecutionAttempt" (
    "id" TEXT NOT NULL,
    "reasoningRunId" TEXT,
    "verificationRunId" TEXT,
    "ownerId" TEXT NOT NULL,
    "generation" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "heartbeatAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "uncertaintyCode" TEXT,
    CONSTRAINT "F3ExecutionAttempt_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "F3ExecutionAttempt_generation_positive" CHECK ("generation" > 0),
    CONSTRAINT "F3ExecutionAttempt_status_check" CHECK ("status" IN ('active', 'uncertain', 'completed', 'failed')),
    CONSTRAINT "F3ExecutionAttempt_owner_nonempty" CHECK (length("ownerId") > 0),
    CONSTRAINT "F3ExecutionAttempt_exactly_one_run" CHECK (("reasoningRunId" IS NOT NULL)::int + ("verificationRunId" IS NOT NULL)::int = 1),
    CONSTRAINT "F3ExecutionAttempt_reasoning_fkey" FOREIGN KEY ("reasoningRunId") REFERENCES "ReasoningRun"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "F3ExecutionAttempt_verification_fkey" FOREIGN KEY ("verificationRunId") REFERENCES "VerificationRun"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "F3ExecutionAttempt_reasoningRunId_generation_key" ON "F3ExecutionAttempt"("reasoningRunId", "generation");
CREATE UNIQUE INDEX "F3ExecutionAttempt_verificationRunId_generation_key" ON "F3ExecutionAttempt"("verificationRunId", "generation");
CREATE INDEX "F3ExecutionAttempt_reasoningRunId_status_idx" ON "F3ExecutionAttempt"("reasoningRunId", "status");
CREATE INDEX "F3ExecutionAttempt_verificationRunId_status_idx" ON "F3ExecutionAttempt"("verificationRunId", "status");
CREATE UNIQUE INDEX "F3ExecutionAttempt_reasoning_open_key" ON "F3ExecutionAttempt"("reasoningRunId") WHERE "reasoningRunId" IS NOT NULL AND "status" IN ('active', 'uncertain');
CREATE UNIQUE INDEX "F3ExecutionAttempt_verification_open_key" ON "F3ExecutionAttempt"("verificationRunId") WHERE "verificationRunId" IS NOT NULL AND "status" IN ('active', 'uncertain');
