-- Remaining N6 database indexes that Prisma cannot express:
-- partial unique indexes for bet registration integrity and a GIN index for
-- rewardIds array lookups used by reward read models.

CREATE UNIQUE INDEX "bets_single_null_leg_role_per_batch_idx"
  ON "bets"("batchId")
  WHERE "legRole" IS NULL;

CREATE UNIQUE INDEX "bet_participations_qt_unique_per_bet_idx"
  ON "bet_participations"("betId", "kind", "qualifyConditionId")
  WHERE "kind" = 'QUALIFY_TRACKING' AND "qualifyConditionId" IS NOT NULL;

CREATE UNIQUE INDEX "bet_participations_ru_unique_per_bet_idx"
  ON "bet_participations"("betId", "kind", "usageTrackingId")
  WHERE "kind" = 'REWARD_USAGE' AND "usageTrackingId" IS NOT NULL;

CREATE UNIQUE INDEX "bet_participations_qt_contributes_unique_per_batch_idx"
  ON "bet_participations"("batchId", "qualifyConditionId")
  WHERE
    "kind" = 'QUALIFY_TRACKING'
    AND "contributesToTracking" = true
    AND "qualifyConditionId" IS NOT NULL;

CREATE UNIQUE INDEX "bet_participations_ru_contributes_unique_per_batch_idx"
  ON "bet_participations"("batchId", "usageTrackingId")
  WHERE
    "kind" = 'REWARD_USAGE'
    AND "contributesToTracking" = true
    AND "usageTrackingId" IS NOT NULL;

CREATE INDEX "bet_participations_rewardIds_gin_idx"
  ON "bet_participations"
  USING GIN ("rewardIds");
