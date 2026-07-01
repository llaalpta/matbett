import type { StakeAllocation } from "../../schemas/account-ledger.schema.js";

export type BetAccountingStrategy = {
  kind: "NONE" | "HEDGE";
  strategyType?: "MATCHED_BETTING" | "DUTCHING";
};

export type BetAccountingLegRole = "MAIN" | "HEDGE1" | "HEDGE2" | "HEDGE3";
export type BetSide = "BACK" | "LAY";

const emptyAllocation: StakeAllocation = { real: 0, bonus: 0, freebet: 0 };

export function deriveBetSide(args: {
  strategy: BetAccountingStrategy;
  legRole?: BetAccountingLegRole;
}): BetSide {
  const { strategy, legRole } = args;

  if (
    strategy.kind === "HEDGE" &&
    strategy.strategyType === "MATCHED_BETTING" &&
    legRole &&
    legRole !== "MAIN"
  ) {
    return "LAY";
  }

  return "BACK";
}

export function calculateOpenExposure(args: {
  side: BetSide;
  stake: number;
  risk: number;
}): number {
  const { side, stake, risk } = args;

  return roundMoney(side === "LAY" ? Math.abs(risk) : stake);
}

export function normalizeStakeAllocation(
  allocation: Partial<StakeAllocation> | undefined,
): StakeAllocation {
  return {
    real: nonNegativeMoney(allocation?.real),
    bonus: nonNegativeMoney(allocation?.bonus),
    freebet: nonNegativeMoney(allocation?.freebet),
  };
}

export function sumStakeAllocation(
  allocation: Partial<StakeAllocation> | undefined,
): number {
  const normalized = normalizeStakeAllocation(allocation);

  return roundMoney(normalized.real + normalized.bonus + normalized.freebet);
}

export function buildDefaultStakeAllocation(exposure: number): StakeAllocation {
  return { ...emptyAllocation, real: roundMoney(exposure) };
}

export function normalizeAllocationToExposure(args: {
  allocation: Partial<StakeAllocation> | undefined;
  exposure: number;
}): StakeAllocation {
  const exposure = roundMoney(args.exposure);
  const current = normalizeStakeAllocation(args.allocation);
  const currentTotal = sumStakeAllocation(current);

  if (currentTotal === exposure) {
    return current;
  }

  return {
    ...current,
    real: roundMoney(Math.max(0, current.real + exposure - currentTotal)),
  };
}

export function calculateSuggestedActualProfit(args: {
  status: string;
  profit: number;
  risk: number;
}): number | null {
  switch (args.status) {
    case "WON":
    case "CASHOUT":
      return roundMoney(args.profit);
    case "LOST":
      return roundMoney(args.risk);
    case "VOID":
      return 0;
    default:
      return null;
  }
}

export function isSettledBetStatus(status: string): boolean {
  return (
    status === "WON" ||
    status === "LOST" ||
    status === "VOID" ||
    status === "CASHOUT"
  );
}

export function calculateSettlementMovementAmount(args: {
  exposure?: number;
  returnedStake?: number;
  actualProfit: number;
}): number {
  return roundMoney(
    (args.returnedStake ?? args.exposure ?? 0) + args.actualProfit,
  );
}

export function roundMoney(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100) / 100;
}

function nonNegativeMoney(value: number | undefined): number {
  return roundMoney(Math.max(0, value ?? 0));
}
