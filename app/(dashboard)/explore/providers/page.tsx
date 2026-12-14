import { Suspense } from "react";
import type { Metadata } from "next";

import { Providers } from "@/features/apis";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Fournisseurs d'API · Lakisaye" };

/** Fournisseurs d'API : organisations et membres. */
export default function Route() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement des fournisseurs" />}>
      <Providers />
    </Suspense>
  );
}
