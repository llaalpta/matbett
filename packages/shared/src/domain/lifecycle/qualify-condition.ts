import {
  qualifyConditionStatusOptions,
  type PhaseStatus,
  type PromotionStatus,
  type QualifyConditionStatus,
  type QualifyConditionType,
  type RewardStatus,
  type CashbackCalculationMethod,
} from "../../options.js";

import type {
  LifecycleActionPolicy,
  LifecycleReason,
  LifecycleStatusOption,
  LifecycleWarning,
} from "./types.js";
import type { TimeframeEvaluation } from "./timeframe.js";

export type QualifyConditionParentContext = {
  rewardStatus?: RewardStatus | string;
  promotionStatus?: PromotionStatus | string;
  phaseStatus?: PhaseStatus | string;
};

export type QualifyConditionLifecyclePolicyInput = {
  isPersisted: boolean;
  conditionType?: QualifyConditionType | string;
  conditionStatus?: QualifyConditionStatus | string;
  parents?: QualifyConditionParentContext[];
  timeframeState?: TimeframeEvaluation;
  isTerminalForWarnings?: boolean;
  noRetriesRemaining?: boolean;
};

export type QualifyConditionLifecyclePolicy = {
  canEditStructure: boolean;
  structureReasons: LifecycleReason[];
  canEditStatus: boolean;
  statusReasons: LifecycleReason[];
  statusOptions: LifecycleStatusOption<QualifyConditionStatus>[];
  warnings: LifecycleWarning[];
  supportsBetRegistration: boolean;
  supportsDepositRegistration: boolean;
  trackingAction: LifecycleActionPolicy;
  betEntry: LifecycleActionPolicy;
  depositEntry: LifecycleActionPolicy;
};

export type LossesCashbackCalculationInput = {
  calculationMethod: CashbackCalculationMethod;
  cashbackPercentage: number;
  maxCashbackAmount: number;
  totalStakes: number;
  totalWinnings: number;
  totalLosses: number;
};

export type LossesCashbackCalculationResult = {
  baseAmount: number;
  rawCashbackAmount: number;
  calculatedCashbackAmount: number;
  appliedMaxLimit: number;
};

const qcTrackableStatuses = new Set<string>(["PENDING", "QUALIFYING"]);
type ParentConsistencyReasonTarget = "structure" | "status";

function roundToCents(value: number): number {
  const epsilon = value >= 0 ? Number.EPSILON : -Number.EPSILON;
  return Math.round((value + epsilon) * 100) / 100;
}

export function calculateLossesCashbackAmount({
  calculationMethod,
  cashbackPercentage,
  maxCashbackAmount,
  totalStakes,
  totalWinnings,
  totalLosses,
}: LossesCashbackCalculationInput): LossesCashbackCalculationResult {
  const baseAmount =
    calculationMethod === "NET_LOSS"
      ? Math.max(totalLosses - totalWinnings, 0)
      : calculationMethod === "GROSS_LOSS"
        ? totalLosses
        : totalStakes;
  const rawCashbackAmount =
    Math.max(baseAmount, 0) * (cashbackPercentage / 100);
  const calculatedCashbackAmount = Math.min(
    rawCashbackAmount,
    Math.max(maxCashbackAmount, 0),
  );

  return {
    baseAmount: roundToCents(baseAmount),
    rawCashbackAmount: roundToCents(rawCashbackAmount),
    calculatedCashbackAmount: roundToCents(calculatedCashbackAmount),
    appliedMaxLimit: roundToCents(
      Math.max(rawCashbackAmount - calculatedCashbackAmount, 0),
    ),
  };
}

function dedupeReasons(reasons: LifecycleReason[]): LifecycleReason[] {
  const seen = new Set<string>();
  return reasons.filter((reason) => {
    const key = `${reason.code}:${reason.message}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function isStructureOpenPromotionStatus(
  status: PromotionStatus | string | undefined,
) {
  return (
    status === undefined || status === "NOT_STARTED" || status === "ACTIVE"
  );
}

function isStructureOpenPhaseStatus(status: PhaseStatus | string | undefined) {
  return (
    status === undefined || status === "NOT_STARTED" || status === "ACTIVE"
  );
}

function isRuntimeOpenPromotionStatus(
  status: PromotionStatus | string | undefined,
) {
  return status === undefined || status === "ACTIVE";
}

function isRuntimeOpenPhaseStatus(status: PhaseStatus | string | undefined) {
  return status === undefined || status === "ACTIVE";
}

function resolveParents(input: QualifyConditionLifecyclePolicyInput) {
  return input.parents ?? [];
}

function getParentConsistencyReasons(
  parents: QualifyConditionParentContext[],
  target: ParentConsistencyReasonTarget,
): LifecycleReason[] {
  const reasons: LifecycleReason[] = [];
  const blockedTarget = target === "status" ? "el estado" : "la definición";

  for (const parent of parents) {
    if (!isStructureOpenPromotionStatus(parent.promotionStatus)) {
      reasons.push({
        code: "promotion_not_open",
        message: `La promoción padre ya no está en un estado abierto; ${blockedTarget} de la condición no se puede modificar.`,
      });
    }

    if (!isStructureOpenPhaseStatus(parent.phaseStatus)) {
      reasons.push({
        code: "phase_not_open",
        message: `La fase padre ya no está en un estado abierto; ${blockedTarget} de la condición no se puede modificar.`,
      });
    }

    if (
      parent.rewardStatus !== undefined &&
      parent.rewardStatus !== "QUALIFYING"
    ) {
      reasons.push({
        code: "reward_not_qualifying",
        message: `La recompensa asociada ya no está calificando; ${blockedTarget} de la condición no se puede modificar.`,
      });
    }
  }

  return dedupeReasons(reasons);
}

function getTrackingActionReasons(
  input: QualifyConditionLifecyclePolicyInput,
  parents: QualifyConditionParentContext[],
): LifecycleReason[] {
  const reasons: LifecycleReason[] = [];

  if (!input.isPersisted) {
    reasons.push({
      code: "condition_not_persisted",
      message:
        "Guarda la condición de calificación primero para poder registrar acciones de tracking desde su contexto.",
    });
  }

  if (!qcTrackableStatuses.has(input.conditionStatus ?? "")) {
    reasons.push({
      code: "condition_not_trackable",
      message:
        "Solo se pueden registrar acciones de tracking cuando la condición de calificación está Pendiente o Calificando.",
    });
  }

  if (parents.length === 0) {
    reasons.push({
      code: "missing_parent_context",
      message:
        "No hay una recompensa activa asociada a esta condición de calificación para registrar tracking contextual.",
    });
  }

  for (const parent of parents) {
    if (
      parent.rewardStatus !== undefined &&
      parent.rewardStatus !== "QUALIFYING"
    ) {
      reasons.push({
        code: "reward_not_qualifying",
        message: "La recompensa asociada ya no está en fase de calificación.",
      });
    }

    if (!isRuntimeOpenPromotionStatus(parent.promotionStatus)) {
      reasons.push({
        code: "promotion_not_active",
        message:
          "La promoción debe estar activa para registrar tracking sobre esta condición de calificación.",
      });
    }

    if (!isRuntimeOpenPhaseStatus(parent.phaseStatus)) {
      reasons.push({
        code: "phase_not_active",
        message:
          "La fase debe estar activa para registrar tracking sobre esta condición de calificación.",
      });
    }
  }

  return dedupeReasons(reasons);
}

function buildQualifyConditionWarnings(
  input: QualifyConditionLifecyclePolicyInput,
): LifecycleWarning[] {
  const warnings: LifecycleWarning[] = [];
  const isTerminal =
    input.isTerminalForWarnings ??
    (input.conditionStatus === "FULFILLED" ||
      input.conditionStatus === "FAILED" ||
      input.conditionStatus === "EXPIRED");

  if (input.noRetriesRemaining && !isTerminal) {
    warnings.push({
      code: "no_retries_remaining",
      message:
        "La condición de calificación ya no tiene reintentos disponibles, pero su estado sigue abierto.",
    });
  }

  if (input.timeframeState?.state === "after_end" && !isTerminal) {
    warnings.push({
      code: "outside_qualification_timeframe",
      message:
        "La condición de calificación está fuera de su periodo de calificación, pero su estado sigue abierto.",
    });
  }

  if (
    input.timeframeState?.state === "before_start" &&
    input.conditionStatus === "QUALIFYING"
  ) {
    warnings.push({
      code: "qualification_before_start",
      message:
        "La condición de calificación figura Calificando antes del inicio de su periodo de calificación.",
    });
  }

  return dedupeReasons(warnings);
}

export function getQualifyConditionLifecyclePolicy(
  input: QualifyConditionLifecyclePolicyInput,
): QualifyConditionLifecyclePolicy {
  const parents = resolveParents(input);
  const statusReasons = input.isPersisted
    ? getParentConsistencyReasons(parents, "status")
    : [];
  const structureReasons: LifecycleReason[] = input.isPersisted
    ? getParentConsistencyReasons(parents, "structure")
    : [];

  if (
    input.isPersisted &&
    input.conditionStatus !== undefined &&
    !qcTrackableStatuses.has(input.conditionStatus)
  ) {
    structureReasons.push({
      code: "condition_not_open",
      message:
        "La definición solo se puede modificar mientras la condición está Pendiente o Calificando.",
    });
  }

  const mergedStructureReasons = dedupeReasons(structureReasons);
  const mergedStatusReasons = dedupeReasons(statusReasons);

  const statusOptions = qualifyConditionStatusOptions.map(
    (option): LifecycleStatusOption<QualifyConditionStatus> => ({
      value: option.value,
      label: option.label,
      enabled: mergedStatusReasons.length === 0,
      reasons: mergedStatusReasons,
    }),
  );

  const trackingReasons = getTrackingActionReasons(input, parents);
  const supportsBetRegistration =
    input.conditionType === "BET" || input.conditionType === "LOSSES_CASHBACK";
  const supportsDepositRegistration = input.conditionType === "DEPOSIT";

  return {
    canEditStructure: mergedStructureReasons.length === 0,
    structureReasons: mergedStructureReasons,
    canEditStatus: mergedStatusReasons.length === 0,
    statusReasons: mergedStatusReasons,
    statusOptions,
    warnings: buildQualifyConditionWarnings(input),
    supportsBetRegistration,
    supportsDepositRegistration,
    trackingAction: {
      supported: supportsBetRegistration || supportsDepositRegistration,
      enabled: trackingReasons.length === 0,
      reasons: trackingReasons,
    },
    betEntry: {
      supported: supportsBetRegistration,
      enabled: supportsBetRegistration && trackingReasons.length === 0,
      reasons: trackingReasons,
    },
    depositEntry: {
      supported: supportsDepositRegistration,
      enabled: supportsDepositRegistration && trackingReasons.length === 0,
      reasons: trackingReasons,
    },
  };
}
