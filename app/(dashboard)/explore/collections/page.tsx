import { Suspense } from "react";
import type { Metadata } from "next";

import { Collections } from "@/features/apis";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Mes collections · Lakisaye" };

/** Mes collections d'API. */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement des collections" />}>
      <Collections />
    </Suspense>
  );
}
