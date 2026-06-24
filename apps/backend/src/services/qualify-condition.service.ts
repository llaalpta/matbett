import { createId } from '@paralleldrive/cuid2';
import type { IQualifyConditionService } from '@matbett/api';
import {
  QualifyConditionSchema,
  getQualifyConditionLifecyclePolicy,
  resolveTimeframeWindow,
  type QualifyCondition,
  type QualifyConditionEntity,
  type QualifyConditionListInput,
  type PaginatedResponse,
} from '@matbett/shared';
import type { Prisma } from '@prisma/client';

import { extractQualifyConditions } from '../lib/transformers/qualify-condition.transformer.js';
import { toQualifyConditionEntity } from '../lib/transformers/reward.transformer.js';
import { QualifyConditionRepository } from '../repositories/qualify-condition.repository.js';
import { toInputJson } from '../utils/prisma-json.js';
import { AppError, BadRequestError } from '../utils/errors.js';
import { prisma } from '../lib/prisma.js';
import { PromotionRepository } from '../repositories/promotion.repository.js';
import { toPromotionEntity } from '../lib/transformers/promotion.transformer.js';
import { RewardRepository } from '../repositories/reward.repository.js';
import {
  compareNullableDates,
  formatLifecycleReasons,
  getDisabledStatusReasons,
} from './lifecycle.helpers.js';
import { mapQualifyConditionStatusDates } from './reward-status-date.helpers.js';
import { registerAnchorRef, resolveTimeframeAnchors } from './timeframe-anchor.helpers.js';

const normalizeQualifyConditionDefinition = (
  condition: QualifyCondition | QualifyConditionEntity
) => ({
  identity: 'id' in condition && condition.id ? `id:${condition.id}` : null,
  type: condition.type,
  description: condition.description ?? null,
  timeframe: condition.timeframe,
  conditions: condition.conditions,
});

const hasQualifyConditionDefinitionChanges = (
  nextCondition: QualifyCondition,
  existingCondition: QualifyConditionEntity
) =>
  JSON.stringify(normalizeQualifyConditionDefinition(nextCondition)) !==
  JSON.stringify(normalizeQualifyConditionDefinition(existingCondition));

export class QualifyConditionService implements IQualifyConditionService {
  private readonly repository: QualifyConditionRepository;
  private readonly promotionRepository: PromotionRepository;
  private readonly rewardRepository: RewardRepository;

  constructor() {
    this.repository = new QualifyConditionRepository();
    this.promotionRepository = new PromotionRepository();
    this.rewardRepository = new RewardRepository();
  }

  async list(
    userId: string,
    input: QualifyConditionListInput
  ): Promise<PaginatedResponse<QualifyConditionEntity>> {
    const { pageIndex, pageSize, status, type, promotionId, rewardId, sorting, globalFilter } =
      input;

    const where: Prisma.RewardQualifyConditionWhereInput = {};

    if (status) {
      where.status = status;
    }
    if (type) {
      where.type = type;
    }
    if (promotionId) {
      where.promotionId = promotionId;
    }
    if (rewardId) {
      where.rewards = {
        some: {
          id: rewardId,
        },
      };
    }
    if (globalFilter && globalFilter.trim().length > 0) {
      const search = globalFilter.trim();
      where.OR = [
        {
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          promotion: {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
        {
          rewards: {
            some: {
              type: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        },
      ];
    }

    const sortId = sorting?.[0]?.id;
    const sortDirection = sorting?.[0]?.desc ? 'desc' : 'asc';
    const requiresCustomTemporalSort = sortId === 'timeframeStart' || sortId === 'timeframeEnd';

    let orderBy: Prisma.RewardQualifyConditionOrderByWithRelationInput = {
      createdAt: 'desc',
    };
    if (sorting && sorting.length > 0 && sorting[0]) {
      const { id, desc } = sorting[0];
      const direction = desc ? 'desc' : 'asc';
      if (
        id === 'createdAt' ||
        id === 'updatedAt' ||
        id === 'status' ||
        id === 'type' ||
        id === 'description'
      ) {
        orderBy = { [id]: direction };
      }
    }

    const [rows, total, promotions] = await prisma.$transaction(async (tx) => {
      const rowsPromise = this.repository.findManyForUser(
        userId,
        requiresCustomTemporalSort
          ? {
              where,
            }
          : {
              where,
              orderBy,
              skip: pageIndex * pageSize,
              take: pageSize,
            },
        tx
      );
      const totalPromise = this.repository.countForUser(userId, where, tx);

      const rowsResult = await rowsPromise;
      const promotionIds = [...new Set(rowsResult.map((row) => row.promotionId))];
      const promotionsResult =
        promotionIds.length > 0
          ? await this.promotionRepository.findMany(
              {
                where: {
                  id: {
                    in: promotionIds,
                  },
                },
              },
              tx
            )
          : [];

      const totalResult = await totalPromise;

      return [rowsResult, totalResult, promotionsResult] as const;
    });

    const promotionById = new Map(
      promotions.map((promotion) => [promotion.id, toPromotionEntity(promotion)])
    );

    let data = rows.map((row) => {
      const entity = toQualifyConditionEntity(row);
      const promotion = promotionById.get(entity.promotionId);
      const timeframeWindow = resolveTimeframeWindow(entity.timeframe, promotion);

      return {
        ...entity,
        timeframeStart: timeframeWindow.start,
        timeframeEnd: timeframeWindow.end,
      };
    });

    if (requiresCustomTemporalSort) {
      data = [...data].sort((left, right) =>
        compareNullableDates(
          sortId === 'timeframeStart' ? left.timeframeStart : left.timeframeEnd,
          sortId === 'timeframeStart' ? right.timeframeStart : right.timeframeEnd,
          sortDirection
        )
      );
    }

    const pagedData = requiresCustomTemporalSort
      ? data.slice(pageIndex * pageSize, pageIndex * pageSize + pageSize)
      : data;

    return {
      data: pagedData,
      meta: {
        pageCount: Math.ceil(total / pageSize),
        rowCount: total,
        pageIndex,
        pageSize,
      },
    };
  }

  async getById(id: string, userId: string): Promise<QualifyConditionEntity | null> {
    const condition = await this.repository.findByIdForUser(id, userId);
    if (!condition) {
      return null;
    }
    return toQualifyConditionEntity(condition);
  }

  async createForReward(
    userId: string,
    rewardId: string,
    data: QualifyCondition
  ): Promise<QualifyConditionEntity> {
    return prisma.$transaction(async (tx) => {
      const reward = await this.rewardRepository.findByIdForUser(userId, rewardId, tx);

      if (!reward) {
        throw new AppError('Reward not found', 404);
      }

      const validated = QualifyConditionSchema.parse(data);
      const conditionStatus = validated.status ?? 'PENDING';

      if (conditionStatus !== 'PENDING' && conditionStatus !== 'QUALIFYING') {
        throw new BadRequestError(
          'A contextually created qualify condition must start in PENDING or QUALIFYING status.'
        );
      }

      const lifecyclePolicy = getQualifyConditionLifecyclePolicy({
        isPersisted: true,
        conditionType: validated.type,
        conditionStatus,
        parents: [
          {
            rewardStatus: reward.status,
            phaseStatus: reward.phase.status,
            promotionStatus: reward.phase.promotion.status,
          },
        ],
      });

      if (!lifecyclePolicy.canEditStructure) {
        throw new BadRequestError(formatLifecycleReasons(lifecyclePolicy.structureReasons));
      }

      const statusDisabledReasons = getDisabledStatusReasons(
        lifecyclePolicy.statusOptions,
        conditionStatus
      );

      if (statusDisabledReasons.length > 0) {
        throw new BadRequestError(formatLifecycleReasons(statusDisabledReasons));
      }

      const conditionId = validated.id ?? createId();
      const anchorRefMap = new Map<string, string>();
      registerAnchorRef(anchorRefMap, 'PROMOTION', reward.promotionId);
      registerAnchorRef(anchorRefMap, 'PHASE', reward.phaseId);
      registerAnchorRef(anchorRefMap, 'REWARD', reward.id);
      registerAnchorRef(anchorRefMap, 'QUALIFY_CONDITION', conditionId, validated.clientId);

      const created = await this.repository.create(
        {
          id: conditionId,
          type: validated.type,
          description: validated.description ?? null,
          status: conditionStatus,
          timeframe: toInputJson(resolveTimeframeAnchors(validated.timeframe, anchorRefMap)),
          conditions: extractQualifyConditions(validated),
          promotion: {
            connect: {
              id: reward.promotionId,
            },
          },
          rewards: {
            connect: {
              id: reward.id,
            },
          },
          ...mapQualifyConditionStatusDates(conditionStatus, validated.statusDate),
        },
        tx
      );

      return toQualifyConditionEntity(created);
    });
  }

  async update(
    id: string,
    data: QualifyCondition,
    userId: string
  ): Promise<QualifyConditionEntity> {
    const existing = await this.repository.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError('Qualify condition not found', 404);
    }

    const validated = QualifyConditionSchema.parse(data);
    const existingEntity = toQualifyConditionEntity(existing);
    const parentContexts = existing.rewards.map((reward) => ({
      rewardStatus: reward.status,
      phaseStatus: reward.phase.status,
      promotionStatus: reward.phase.promotion.status,
    }));
    const statusLifecyclePolicy = getQualifyConditionLifecyclePolicy({
      isPersisted: true,
      conditionType: validated.type,
      conditionStatus: validated.status,
      parents: parentContexts,
    });
    const structureLifecyclePolicy = getQualifyConditionLifecyclePolicy({
      isPersisted: true,
      conditionType: existingEntity.type,
      conditionStatus: existingEntity.status,
      parents: parentContexts,
    });
    const statusDisabledReasons = getDisabledStatusReasons(
      statusLifecyclePolicy.statusOptions,
      validated.status
    );

    if (statusDisabledReasons.length > 0) {
      throw new BadRequestError(formatLifecycleReasons(statusDisabledReasons));
    }

    if (
      !structureLifecyclePolicy.canEditStructure &&
      hasQualifyConditionDefinitionChanges(validated, existingEntity)
    ) {
      throw new BadRequestError(formatLifecycleReasons(structureLifecyclePolicy.structureReasons));
    }

    const statusDates = mapQualifyConditionStatusDates(validated.status, validated.statusDate);

    const updateInput: Prisma.RewardQualifyConditionUpdateInput = {
      type: validated.type,
      description: validated.description ?? null,
      status: validated.status,
      timeframe: toInputJson(validated.timeframe),
      conditions: extractQualifyConditions(validated),
      ...statusDates,
    };

    const updated = await this.repository.update(id, updateInput);
    return toQualifyConditionEntity(updated);
  }

  async delete(id: string, userId: string): Promise<void> {
    const existing = await this.repository.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError('Qualify condition not found', 404);
    }

    const hasDirectChildren =
      existing._count.rewards > 0 ||
      existing._count.depositParticipations > 0 ||
      existing._count.betParticipations > 0;

    if (hasDirectChildren) {
      throw new BadRequestError(
        'Cannot delete qualify condition with child entities. Remove children first.'
      );
    }

    await this.repository.delete(id);
  }
}
