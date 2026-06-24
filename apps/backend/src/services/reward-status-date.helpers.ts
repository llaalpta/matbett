import type { QualifyCondition, Reward } from '@matbett/shared';

import { BadRequestError } from '../utils/errors.js';

export const mapRewardStatusDates = (
  status: Reward['status'] | undefined,
  statusDate: Date | undefined
) => {
  const dates: {
    qualifyConditionsFulfilledAt?: Date | null;
    claimedAt?: Date | null;
    receivedAt?: Date | null;
    useStartedAt?: Date | null;
    useCompletedAt?: Date | null;
    expiredAt?: Date | null;
  } = {};

  if (!status) {
    return dates;
  }

  switch (status) {
    case 'PENDING_TO_CLAIM':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.qualifyConditionsFulfilledAt = statusDate;
      break;
    case 'CLAIMED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.claimedAt = statusDate;
      break;
    case 'RECEIVED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.receivedAt = statusDate;
      break;
    case 'IN_USE':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.useStartedAt = statusDate;
      break;
    case 'USED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.useCompletedAt = statusDate;
      break;
    case 'EXPIRED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.expiredAt = statusDate;
      break;
    default:
      break;
  }

  return dates;
};

export const mapQualifyConditionStatusDates = (
  status: QualifyCondition['status'] | undefined,
  statusDate: Date | undefined
) => {
  const dates: {
    startedAt?: Date | null;
    qualifiedAt?: Date | null;
    failedAt?: Date | null;
    expiredAt?: Date | null;
  } = {};

  if (!status) {
    return dates;
  }

  switch (status) {
    case 'QUALIFYING':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.startedAt = statusDate;
      break;
    case 'FULFILLED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.qualifiedAt = statusDate;
      break;
    case 'FAILED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.failedAt = statusDate;
      break;
    case 'EXPIRED':
      if (!statusDate) {
        throw new BadRequestError('statusDate is required when changing status.');
      }
      dates.expiredAt = statusDate;
      break;
    default:
      break;
  }

  return dates;
};
