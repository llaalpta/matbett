"use client";

import { FolderKanban } from "lucide-react";
import Link from "next/link";

import { QualifyConditionOperationalTable } from "@/components/molecules/qualifyConditions/QualifyConditionOperationalTable";
import { Button } from "@/components/ui/button";
import { PageContent } from "@/components/ui/page-content";
import { PageHeader } from "@/components/ui/page-header";

export default function QualifyConditionListPageContent() {
  return (
    <PageContent fitViewport>
      <PageHeader
        eyebrow="Promociones"
        title="Condiciones de calificación"
        description="Vista operativa para decidir rápido si una condición requiere tracking, revisión o navegación a su recompensa."
        actions={
          <Link href="/promotions">
            <Button variant="outline">
              <FolderKanban className="mr-2 h-4 w-4" />
              Ir a promociones
            </Button>
          </Link>
        }
      />

      <QualifyConditionOperationalTable showFilters fitViewport />
    </PageContent>
  );
}
