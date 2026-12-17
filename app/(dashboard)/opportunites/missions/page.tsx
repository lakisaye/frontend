import { Suspense } from "react";
import type { Metadata } from "next";

import { MissionsExplore } from "@/features/missions";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Missions · Lakisaye" };

/** Missions (/opportunites/missions) : page publique. */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement des missions" />}>
      <MissionsExplore />
    </Suspense>
  );
}
