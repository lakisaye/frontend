import { Suspense } from "react";
import type { Metadata } from "next";

import { ApiCatalog } from "@/features/apis";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Explorer les API · Lakisaye" };

/** Catalogue des API (/explore). */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement du catalogue d'API" aside categories />}>
      <ApiCatalog />
    </Suspense>
  );
}
