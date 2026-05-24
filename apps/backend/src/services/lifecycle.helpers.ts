type LifecycleReason = { message: string };

type LifecycleStatusOption<TStatus extends string> = {
  value: TStatus;
  enabled: boolean;
  reasons: LifecycleReason[];
};

export const formatLifecycleReasons = (reasons: LifecycleReason[]) =>
  reasons.map((reason) => reason.message).join(' ');

export const getDisabledStatusReasons = <TStatus extends string>(
  options: LifecycleStatusOption<TStatus>[],
  status: TStatus | undefined
) => {
  if (!status) {
    return [];
  }

  const option = options.find((candidate) => candidate.value === status);
  return option && !option.enabled ? option.reasons : [];
};

export function compareNullableDates(
  left: Date | null | undefined,
  right: Date | null | undefined,
  direction: 'asc' | 'desc',
  options: { nullsLast?: boolean } = {}
) {
  if (!left && !right) {
    return 0;
  }

  if (options.nullsLast) {
    if (!left) {
      return 1;
    }

    if (!right) {
      return -1;
    }
  }

  if (!left) {
    return 1;
  }

  if (!right) {
    return -1;
  }

  return direction === 'asc' ? left.getTime() - right.getTime() : right.getTime() - left.getTime();
}
