-- Defense-in-depth constraints for bet registration persistence.
-- Prisma cannot model PostgreSQL CHECK constraints, so this migration is
-- intentionally maintained as SQL after the schema-level migration phase.

UPDATE "bet_registration_batches"
SET
  "strategyType" = NULL,
  "lineMode" = NULL,
  "mode" = NULL,
  "dutchingOptionsCount" = NULL,
  "hedgeAdjustmentType" = NULL,
  "scenarioId" = NULL,
  "calculationParticipationId" = NULL
WHERE "strategyKind" = 'NONE';

ALTER TABLE "bet_registration_batches"
  ADD CONSTRAINT "bet_registration_batches_strategy_kind_check"
  CHECK ("strategyKind" IN ('NONE', 'HEDGE'));

ALTER TABLE "bet_registration_batches"
  ADD CONSTRAINT "bet_registration_batches_strategy_enum_check"
  CHECK (
    ("strategyType" IS NULL OR "strategyType" IN ('MATCHED_BETTING', 'DUTCHING'))
    AND ("lineMode" IS NULL OR "lineMode" IN ('SINGLE', 'COMBINED_2', 'COMBINED_3'))
    AND ("mode" IS NULL OR "mode" IN ('STANDARD', 'OVERLAY', 'UNDERLAY'))
    AND ("hedgeAdjustmentType" IS NULL OR "hedgeAdjustmentType" IN ('UNMATCHED', 'PREPAYMENT'))
  );

ALTER TABLE "bet_registration_batches"
  ADD CONSTRAINT "bet_registration_batches_none_shape_check"
  CHECK (
    "strategyKind" <> 'NONE'
    OR (
      "strategyType" IS NULL
      AND "lineMode" IS NULL
      AND "mode" IS NULL
      AND "dutchingOptionsCount" IS NULL
      AND "hedgeAdjustmentType" IS NULL
      AND "scenarioId" IS NULL
      AND "calculationParticipationId" IS NULL
    )
  );

ALTER TABLE "bet_registration_batches"
  ADD CONSTRAINT "bet_registration_batches_hedge_shape_check"
  CHECK (
    "strategyKind" <> 'HEDGE'
    OR (
      "strategyType" IS NOT NULL
      AND "lineMode" IS NOT NULL
      AND "mode" IS NOT NULL
      AND "scenarioId" IS NOT NULL
    )
  );

ALTER TABLE "bet_registration_batches"
  ADD CONSTRAINT "bet_registration_batches_strategy_matrix_check"
  CHECK (
    "strategyKind" <> 'HEDGE'
    OR COALESCE((
      (
        ("strategyType" = 'MATCHED_BETTING' AND "dutchingOptionsCount" IS NULL)
        OR ("strategyType" = 'DUTCHING' AND "lineMode" = 'SINGLE' AND "dutchingOptionsCount" IN (2, 3))
        OR ("strategyType" = 'DUTCHING' AND "lineMode" IN ('COMBINED_2', 'COMBINED_3') AND "dutchingOptionsCount" IS NULL)
      )
      AND ("lineMode" NOT IN ('COMBINED_2', 'COMBINED_3') OR "mode" = 'STANDARD')
      AND ("hedgeAdjustmentType" IS NULL OR "lineMode" = 'SINGLE')
      AND (
        "hedgeAdjustmentType" IS NULL
        OR "hedgeAdjustmentType" <> 'UNMATCHED'
        OR "strategyType" = 'MATCHED_BETTING'
      )
    ), false)
  );

ALTER TABLE "bets"
  ADD CONSTRAINT "bets_leg_role_check"
  CHECK ("legRole" IS NULL OR "legRole" IN ('MAIN', 'HEDGE1', 'HEDGE2', 'HEDGE3'));

ALTER TABLE "bets"
  ADD CONSTRAINT "bets_leg_order_check"
  CHECK ("legOrder" >= 0);

ALTER TABLE "bet_participations"
  ADD CONSTRAINT "bet_participations_kind_check"
  CHECK ("kind" IN ('QUALIFY_TRACKING', 'REWARD_USAGE'));

ALTER TABLE "bet_participations"
  ADD CONSTRAINT "bet_participations_reward_type_check"
  CHECK (
    "rewardType" IN (
      'FREEBET',
      'CASHBACK_FREEBET',
      'BET_BONUS_ROLLOVER',
      'BET_BONUS_NO_ROLLOVER',
      'ENHANCED_ODDS',
      'CASINO_SPINS'
    )
  );

ALTER TABLE "bet_participations"
  ADD CONSTRAINT "bet_participations_reward_usage_shape_check"
  CHECK (
    "kind" <> 'REWARD_USAGE'
    OR (
      "rewardId" IS NOT NULL
      AND "usageTrackingId" IS NOT NULL
      AND "qualifyConditionId" IS NULL
      AND "calculationRewardId" IS NULL
      AND COALESCE(array_length("rewardIds", 1), 0) = 0
      AND "rewardType" <> 'CASINO_SPINS'
    )
  );

ALTER TABLE "bet_participations"
  ADD CONSTRAINT "bet_participations_qualify_tracking_shape_check"
  CHECK (
    "kind" <> 'QUALIFY_TRACKING'
    OR (
      "qualifyConditionId" IS NOT NULL
      AND "rewardId" IS NULL
      AND "usageTrackingId" IS NULL
      AND COALESCE(array_length("rewardIds", 1), 0) > 0
      AND "calculationRewardId" IS NOT NULL
      AND "calculationRewardId" = ANY("rewardIds")
    )
  );
