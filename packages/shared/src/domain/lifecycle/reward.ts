import {
  rewardStatusOptions,
  type ClaimMethod,
  type PhaseStatus,
  type PromotionStatus,
  type QualifyConditionStatus,
  type RewardStatus,
  type RewardType,
} from "../../options";

import type {
  LifecycleActionPolicy,
  LifecycleReason,
  LifecycleStatusOption,
  LifecycleWarning,
} from "./types";
import type { TimeframeEvaluation } from "./timeframe";

export type RewardLifecyclePolicyInput = {
  isPersisted: boolean;
  rewardType?: RewardType | string;
  rewardStatus?: RewardStatus | string;
  claimMethod?: ClaimMethod | string;
  promotionStatus?: PromotionStatus | string;
  phaseStatus?: PhaseStatus | string;
  qualifyConditionStatuses?: Array<
    QualifyConditionStatus | string | null | undefined
  >;
  usageTimeframeState?: TimeframeEvaluation;
  usageAvailable?: boolean;
  isTerminalForWarnings?: boolean;
};

export type RewardLifecyclePolicy = {
  canEditStructure: boolean;
  structureReasons: LifecycleReason[];
  canEditStatus: boolean;
  statusOptions: LifecycleStatusOption<RewardStatus>[];
  warnings: LifecycleWarning[];
  betEntry: LifecycleActionPolicy;
  supportsBetUsage: boolean;
};

const rewardBetUsageTypes = new Set<string>([
  "FREEBET",
  "CASHBACK_FREEBET",
  "BET_BONUS_ROLLOVER",
  "BET_BONUS_NO_ROLLOVER",
  "ENHANCED_ODDS",
]);

const manualClaimMethods = new Set<string>([
  "MANUAL_CLICK",
  "MANUAL_CODE",
  "CUSTOMER_SERVICE",
]);

const qcOpenStatuses = new Set<string>(["PENDING", "QUALIFYING"]);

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
  status: RewardLifecyclePolicyInput["promotionStatus"],
) {
  return (
    status === undefined || status === "NOT_STARTED" || status === "ACTIVE"
  );
}

function isStructureOpenPhaseStatus(
  status: RewardLifecyclePolicyInput["phaseStatus"],
) {
  return (
    status === undefined || status === "NOT_STARTED" || status === "ACTIVE"
  );
}

function isRewardBetUsageSupported(
  rewardType: RewardLifecyclePolicyInput["rewardType"],
) {
  if (!rewardType) {
    return false;
  }

  return rewardBetUsageTypes.has(rewardType);
}

function isRewardUsableInBetStatus(
  status: RewardLifecyclePolicyInput["rewardStatus"],
) {
  return status === "RECEIVED" || status === "IN_USE";
}

function areAllQualifyConditionsFulfilled(
  qualifyConditionStatuses: RewardLifecyclePolicyInput["qualifyConditionStatuses"],
) {
  return (
    Array.isArray(qualifyConditionStatuses) &&
    qualifyConditionStatuses.length > 0 &&
    qualifyConditionStatuses.every((status) => status === "FULFILLED")
  );
}

function areAllQualifyConditionsOpenForRewardReopen(
  qualifyConditionStatuses: RewardLifecyclePolicyInput["qualifyConditionStatuses"],
) {
  return (
    Array.isArray(qualifyConditionStatuses) &&
    qualifyConditionStatuses.every(
      (status) =>
        status === undefined || status === null || qcOpenStatuses.has(status),
    )
  );
}

function buildRewardStatusOptionReasons(
  status: RewardStatus,
  input: RewardLifecyclePolicyInput,
): LifecycleReason[] {
  const reasons: LifecycleReason[] = [];
  const allQualifyConditionsFulfilled = areAllQualifyConditionsFulfilled(
    input.qualifyConditionStatuses,
  );
  const allQualifyConditionsOpen = areAllQualifyConditionsOpenForRewardReopen(
    input.qualifyConditionStatuses,
  );

  switch (status) {
    case "QUALIFYING":
      if (!isStructureOpenPromotionStatus(input.promotionStatus)) {
        reasons.push({
          code: "promotion_not_open",
          message:
            "La promoción padre debe estar en un estado abierto para volver la recompensa a Calificando.",
        });
      }
      if (!isStructureOpenPhaseStatus(input.phaseStatus)) {
        reasons.push({
          code: "phase_not_open",
          message:
            "La fase padre debe estar en un estado abierto para volver la recompensa a Calificando.",
        });
      }
      if (!allQualifyConditionsOpen) {
        reasons.push({
          code: "qualify_conditions_not_open",
          message:
            "Todas las condiciones de calificación deben estar Pendiente o Calificando para volver la recompensa a Calificando.",
        });
      }
      break;
    case "PENDING_TO_CLAIM":
    case "CLAIMED":
      if (!allQualifyConditionsFulfilled) {
        reasons.push({
          code: "qualify_conditions_not_fulfilled",
          message:
            "Todas las condiciones de calificación deben estar Cumplidas para avanzar este estado de la recompensa.",
        });
      }
      if (!manualClaimMethods.has(input.claimMethod ?? "")) {
        reasons.push({
          code: "manual_claim_required",
          message:
            "Este estado solo está disponible para recompensas con método de reclamación manual.",
        });
      }
      break;
    case "RECEIVED":
    case "IN_USE":
    case "USED":
      if (!allQualifyConditionsFulfilled) {
        reasons.push({
          code: "qualify_conditions_not_fulfilled",
          message:
            "Todas las condiciones de calificación deben estar Cumplidas para avanzar este estado de la recompensa.",
        });
      }
      break;
    case "EXPIRED":
      break;
    default:
      break;
  }

  return dedupeReasons(reasons);
}

function buildRewardWarnings(
  input: RewardLifecyclePolicyInput,
): LifecycleWarning[] {
  const warnings: LifecycleWarning[] = [];
  const qualifyConditionStatuses = input.qualifyConditionStatuses ?? [];
  const isTerminal =
    input.isTerminalForWarnings ??
    (input.rewardStatus === "USED" || input.rewardStatus === "EXPIRED");

  if (qualifyConditionStatuses.some((status) => status === "FAILED")) {
    warnings.push({
      code: "child_qc_failed",
      message:
        "Hay condiciones de calificación en estado Fallida; revisa si la recompensa debe seguir en su estado actual.",
    });
  }

  if (qualifyConditionStatuses.some((status) => status === "EXPIRED")) {
    warnings.push({
      code: "child_qc_expired",
      message:
        "Hay condiciones de calificación en estado Expirada; revisa si la recompensa debe seguir en su estado actual.",
    });
  }

  if (input.usageTimeframeState?.state === "after_end" && !isTerminal) {
    warnings.push({
      code: "outside_usage_timeframe",
      message:
        "La recompensa está fuera de su periodo de uso, pero su estado sigue abierto. Revisa si debes actualizar manualmente el estado.",
    });
  }

  if (
    input.usageTimeframeState?.state === "before_start" &&
    input.rewardStatus === "IN_USE"
  ) {
    warnings.push({
      code: "usage_before_start",
      message:
        "La recompensa figura En uso antes del inicio de su periodo de uso. Revisa si debes actualizar manualmente el estado.",
    });
  }

  return dedupeReasons(warnings);
}

export function getRewardLifecyclePolicy(
  input: RewardLifecyclePolicyInput,
): RewardLifecyclePolicy {
  const structureReasons: LifecycleReason[] = [];

  if (input.isPersisted) {
    if (!isStructureOpenPromotionStatus(input.promotionStatus)) {
      structureReasons.push({
        code: "promotion_not_open",
        message:
          "La promoción ya no está en una fase editable; la configuración de la recompensa no se puede modificar.",
      });
    }

    if (!isStructureOpenPhaseStatus(input.phaseStatus)) {
      structureReasons.push({
        code: "phase_not_open",
        message:
          "La fase ya no está en un estado editable; la configuración de la recompensa no se puede modificar.",
      });
    }

    if (input.rewardStatus !== "QUALIFYING") {
      structureReasons.push({
        code: "reward_not_qualifying",
        message:
          "La configuración solo se puede editar mientras la recompensa está en estado Calificando.",
      });
    }
  }

  const statusOptions = rewardStatusOptions.map(
    (option): LifecycleStatusOption<RewardStatus> => {
      const reasons = buildRewardStatusOptionReasons(option.value, input);
      return {
        value: option.value,
        label: option.label,
        enabled: reasons.length === 0,
        reasons,
      };
    },
  );

  const supportsBetUsage = isRewardBetUsageSupported(input.rewardType);
  const betEntryReasons: LifecycleReason[] = [];

  if (supportsBetUsage) {
    if (!input.isPersisted) {
      betEntryReasons.push({
        code: "reward_not_persisted",
        message:
          "Guarda la recompensa primero para poder usarla en el registro contextual.",
      });
    }

    if (!isRewardUsableInBetStatus(input.rewardStatus)) {
      betEntryReasons.push({
        code: "reward_not_usable_in_bet",
        message:
          "La recompensa solo se puede usar en apuestas cuando está Recibida o En uso.",
      });
    }

    if (input.usageTimeframeState?.state === "before_start") {
      betEntryReasons.push({
        code: "usage_before_start",
        message:
          "La recompensa todavía no está dentro de su periodo de uso.",
      });
    }

    if (input.usageTimeframeState?.state === "after_end") {
      betEntryReasons.push({
        code: "outside_usage_timeframe",
        message:
          "La recompensa está fuera de su periodo de uso.",
      });
    }

    if (input.usageAvailable === false) {
      betEntryReasons.push({
        code: "reward_usage_unavailable",
        message: "La recompensa ya no tiene uso disponible.",
      });
    }
  }

  return {
    canEditStructure: structureReasons.length === 0,
    structureReasons: dedupeReasons(structureReasons),
    canEditStatus: true,
    statusOptions,
    warnings: buildRewardWarnings(input),
    supportsBetUsage,
    betEntry: {
      supported: supportsBetUsage,
      enabled: supportsBetUsage && betEntryReasons.length === 0,
      reasons: dedupeReasons(betEntryReasons),
    },
  };
}
