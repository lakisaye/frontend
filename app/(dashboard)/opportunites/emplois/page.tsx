import { Suspense } from "react";
import type { Metadata } from "next";

import { JobsExplore } from "@/features/opportunities";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Offres d'emploi · Lakisaye" };

/** Offres d'emploi (/opportunites/emplois) : page publique. */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement des offres d'emploi" />}>
      <JobsExplore />
    </Suspense>
  );
}
