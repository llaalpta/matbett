export function roundToDecimals(value: number, fractionDigits = 2): number {
  const multiplier = 10 ** fractionDigits;
  const epsilon = Math.sign(value) * 1e-10;
  return Math.round((value + epsilon) * multiplier) / multiplier;
}

export function roundToCents(value: number): number {
  return roundToDecimals(value, 2);
}

export function calculateYield(profit: number, risk: number): number {
  if (risk === 0) {
    return 0;
  }

  return roundToCents((profit / Math.abs(risk)) * 100);
}

export function getLayDenominator(
  layOdds: number,
  commissionRateAfterCommission: number,
): number {
  return layOdds - (1 - commissionRateAfterCommission);
}

export function getBackDenominator(
  backOdds: number,
  commissionRateAfterCommission: number,
): number {
  return (
    backOdds * commissionRateAfterCommission - commissionRateAfterCommission + 1
  );
}

export function getCommissionRate(commission: number): number {
  return (100 - commission) / 100;
}

export function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
