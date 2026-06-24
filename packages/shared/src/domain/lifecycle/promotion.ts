import {
  promotionStatusOptions,
  type PhaseStatus,
  type PromotionStatus,
  type QualifyConditionStatus,
  type RewardStatus,
} from "../../options.js";

import type {
  LifecycleReason,
  LifecycleStatusOption,
  LifecycleWarning,
} from "./types.js";
import type { TimeframeEvaluation } from "./timeframe.js";

export type PromotionLifecycleRewardContext = {
  rewardStatus?: RewardStatus | string;
  qualifyConditionStatuses?: Array<
    QualifyConditionStatus | string | null | undefined
  >;
};

export type PromotionLifecyclePhaseContext = {
  phaseStatus?: PhaseStatus | string;
  rewards?: PromotionLifecycleRewardContext[];
};

export type PromotionLifecyclePolicyInput = {
  isPersisted: boolean;
  promotionStatus?: PromotionStatus | string;
  phases?: PromotionLifecyclePhaseContext[];
  timeframeState?: TimeframeEvaluation;
  isTerminalForWarnings?: boolean;
};

export type PromotionLifecyclePolicy = {
  canEditStructure: boolean;
  structureReasons: LifecycleReason[];
  canEditStatus: boolean;
  statusOptions: LifecycleStatusOption<PromotionStatus>[];
  warnings: LifecycleWarning[];
};

const phaseOpenStatuses = new Set<string>(["NOT_STARTED", "ACTIVE"]);

function dedupeReasons(reasons: LifecycleReason[]) {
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

function hasOpenPhases(phases: PromotionLifecyclePolicyInput["phases"]) {
  return (phases ?? []).some((phase) =>
    phaseOpenStatuses.has(phase.phaseStatus ?? ""),
  );
}

function hasAnyReward(phases: PromotionLifecyclePolicyInput["phases"]) {
  return (phases ?? []).some((phase) => (phase.rewards ?? []).length > 0);
}

function isPromotionTreeInitial(
  phases: PromotionLifecyclePolicyInput["phases"],
) {
  return (phases ?? []).every(
    (phase) =>
      phase.phaseStatus === "NOT_STARTED" &&
      (phase.rewards ?? []).every(
        (reward) =>
          reward.rewardStatus === "QUALIFYING" &&
          (reward.qualifyConditionStatuses ?? []).every(
            (status) => status === "PENDING",
          ),
      ),
  );
}

function buildPromotionStatusOptionReasons(
  status: PromotionStatus,
  input: PromotionLifecyclePolicyInput,
): LifecycleReason[] {
  const reasons: LifecycleReason[] = [];
  const containsReward = hasAnyReward(input.phases);

  if (status !== "NOT_STARTED" && !containsReward) {
    reasons.push({
      code: "no_rewards",
      message:
        "La promoción sin recompensas solo puede permanecer en estado No iniciada.",
    });
  }

  switch (status) {
    case "NOT_STARTED":
      if (!isPromotionTreeInitial(input.phases)) {
        reasons.push({
          code: "phase_tree_not_initial",
          message:
            "La promoción solo puede volver a No iniciada si todas las fases están No iniciadas, con recompensas en Calificando y condiciones de calificación en Pendiente.",
        });
      }
      break;
    case "ACTIVE":
      if (!hasOpenPhases(input.phases)) {
        reasons.push({
          code: "no_open_phases",
          message:
            "La promoción solo puede estar Activa si al menos una fase sigue No iniciada o Activa.",
        });
      }
      break;
    case "COMPLETED":
    case "EXPIRED":
      if (hasOpenPhases(input.phases)) {
        reasons.push({
          code: "open_phases_present",
          message:
            "La promoción no puede cerrarse mientras tenga fases en estados abiertos.",
        });
      }
      break;
    default:
      break;
  }

  return dedupeReasons(reasons);
}

function buildPromotionWarnings(
  input: PromotionLifecyclePolicyInput,
): LifecycleWarning[] {
  const warnings: LifecycleWarning[] = [];
  const isTerminal =
    input.isTerminalForWarnings ??
    (input.promotionStatus === "COMPLETED" ||
      input.promotionStatus === "EXPIRED");

  if (input.timeframeState?.state === "after_end" && !isTerminal) {
    warnings.push({
      code: "outside_promotion_timeframe",
      message:
        "La promoción está fuera de su periodo configurado, pero su estado sigue abierto. Revisa si debes actualizar manualmente el estado.",
    });
  }

  if (
    input.timeframeState?.state === "before_start" &&
    input.promotionStatus === "ACTIVE"
  ) {
    warnings.push({
      code: "promotion_active_before_start",
      message:
        "La promoción figura Activa antes del inicio de su periodo configurado. Revisa si debes actualizar manualmente el estado.",
    });
  }

  return dedupeReasons(warnings);
}

export function getPromotionLifecyclePolicy(
  input: PromotionLifecyclePolicyInput,
): PromotionLifecyclePolicy {
  const structureReasons: LifecycleReason[] = [];

  if (input.isPersisted) {
    if (
      input.promotionStatus !== "NOT_STARTED" &&
      input.promotionStatus !== "ACTIVE"
    ) {
      structureReasons.push({
        code: "promotion_not_open",
        message:
          "La configuración solo se puede editar mientras la promoción está No iniciada o Activa.",
      });
    }
  }

  return {
    canEditStructure: structureReasons.length === 0,
    structureReasons: dedupeReasons(structureReasons),
    canEditStatus: true,
    statusOptions: promotionStatusOptions.map((option) => {
      const reasons = buildPromotionStatusOptionReasons(option.value, input);
      return {
        value: option.value,
        label: option.label,
        enabled: reasons.length === 0,
        reasons,
      };
    }),
    warnings: buildPromotionWarnings(input),
  };
}
