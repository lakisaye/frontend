import { Suspense } from "react";
import type { Metadata } from "next";

import { CommunityHub } from "@/features/collectives";
import { CatalogSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Communauté · Lakisaye" };

/** Communauté (/community) — collectifs et Q&R publiques, lisibles sans compte. */
export default function CommunityPage() {
  return (
    <Suspense fallback={<CatalogSkeleton label="Chargement de la communauté" aside columns={2} />}>
      <CommunityHub />
    </Suspense>
  );
}
