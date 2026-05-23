"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { RewardPromotionContextTable } from "@/components/molecules/rewards/RewardPromotionContextTable";
import { RewardQualifyConditionsTable } from "@/components/molecules/rewards/RewardQualifyConditionsTable";
import { RewardRelatedActivitySection } from "@/components/molecules/rewards/RewardRelatedActivitySection";
import { RewardStandaloneForm } from "@/components/organisms/RewardStandaloneForm";
import { Button } from "@/components/ui/button";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";
import { usePromotion } from "@/hooks/api/usePromotions";
import { useReward } from "@/hooks/api/useRewards";
import { useRewardAccessLogic } from "@/hooks/domain/rewards/useRewardAccessLogic";

export default function RewardDetailPage() {
  const params = useParams<{ id: string }>();
  const rewardId = params.id;
  const { data: reward } = useReward(rewardId);
  const { data: promotion } = usePromotion(reward?.promotionId);
  const rewardAccess = useRewardAccessLogic({
    isPersisted: Boolean(reward?.id),
    rewardType: reward?.type,
    rewardStatus: reward?.status,
    claimMethod: reward?.claimMethod,
    qualifyConditionStatuses: reward?.qualifyConditions.map(
      (condition) => condition.status
    ),
    promotion,
    phaseId: reward?.phaseId,
  });

  return (
    <PageContent reserveActionBar>
      <PageHeader
        eyebrow="Recompensas"
        title="Detalle de recompensa"
        description="Definición, estado, condiciones y tracking de uso de la recompensa."
        actions={
          <>
            <Link href="/rewards">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a recompensas
              </Button>
            </Link>
            {promotion?.id ? (
              <Link href={`/promotions/${promotion.id}`}>
                <Button variant="ghost" size="sm">
                  Ver promoción
                </Button>
              </Link>
            ) : null}
          </>
        }
      />

      {reward ? (
        <RewardPromotionContextTable reward={reward} promotion={promotion} />
      ) : null}

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">
            Definición y condiciones de uso
          </h2>
        </div>
        <RewardStandaloneForm rewardId={rewardId} />
      </section>

      {reward ? (
        <RewardQualifyConditionsTable
          reward={reward}
          canAdd={rewardAccess.isStructureEditable}
          disabledReason={rewardAccess.structureLockedReason}
        />
      ) : null}

      {reward ? (
        <RewardRelatedActivitySection
          rewardId={reward.id}
          canLaunchBetEntry={rewardAccess.canLaunchBetEntry}
          betEntryHref={`/bets/new/from-reward/${rewardId}`}
          betEntryDisabledReason={rewardAccess.betEntryDisabledReason}
        />
      ) : null}
    </PageContent>
  );
}
