import { Suspense } from "react";
import type { Metadata } from "next";

import { RecruitmentBoard } from "@/features/opportunities";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Recrutement · Lakisaye" };

/** Tableau de recrutement (/opportunites/recrutement) : candidatures reçues sur mes offres. */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement du tableau de recrutement" />}>
      <RecruitmentBoard />
    </Suspense>
  );
}
