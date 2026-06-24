import {
  BoundedTimeframeSchema,
  type AnchorRefType,
  type Timeframe,
  type UsageConditions,
} from '@matbett/shared';

import { BadRequestError } from '../utils/errors.js';

const persistedRefType: AnchorRefType = 'persisted';

export type AnchorEntityType = 'PROMOTION' | 'PHASE' | 'REWARD' | 'QUALIFY_CONDITION';

const getAnchorRefKey = (
  entityType: AnchorEntityType,
  refType: AnchorRefType,
  ref: string
): string => `${entityType}:${refType}:${ref}`;

export const registerAnchorRef = (
  refMap: Map<string, string>,
  entityType: AnchorEntityType,
  persistedId: string,
  clientId?: string
): void => {
  refMap.set(getAnchorRefKey(entityType, 'persisted', persistedId), persistedId);
  if (clientId) {
    refMap.set(getAnchorRefKey(entityType, 'client', clientId), persistedId);
  }
};

export const resolveTimeframeAnchors = (
  timeframe: Timeframe,
  refMap: Map<string, string>
): Timeframe => {
  if (timeframe.mode !== 'RELATIVE') {
    return timeframe;
  }

  const { entityType, entityRef, entityRefType } = timeframe.anchor;
  const entityTypeKey: AnchorEntityType = entityType;

  const persistedKey = getAnchorRefKey(entityTypeKey, 'persisted', entityRef);
  const clientKey = getAnchorRefKey(entityTypeKey, 'client', entityRef);
  const resolvedRef = entityRefType === 'client' ? refMap.get(clientKey) : refMap.get(persistedKey);

  if (!resolvedRef) {
    throw new BadRequestError(
      `Invalid relative timeframe anchor: ${entityType}:${entityRefType}:${entityRef}`
    );
  }

  return {
    ...timeframe,
    anchor: {
      ...timeframe.anchor,
      entityRefType: persistedRefType,
      entityRef: resolvedRef,
    },
  };
};

export const resolveUsageConditionsAnchors = (
  usageConditions: UsageConditions,
  refMap: Map<string, string>
): UsageConditions => ({
  ...usageConditions,
  timeframe: BoundedTimeframeSchema.parse(
    resolveTimeframeAnchors(usageConditions.timeframe, refMap)
  ),
});
