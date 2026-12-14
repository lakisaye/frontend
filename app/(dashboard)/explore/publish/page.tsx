import { Suspense } from "react";
import type { Metadata } from "next";

import { PublishApi } from "@/features/apis";
import { WizardSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Publier une API · Lakisaye" };

/** Publication et modification (?edit=slug) d'une API. */
export default function Route() {
  return (
    <Suspense fallback={<WizardSkeleton label="Chargement du formulaire de publication" />}>
      <PublishApi />
    </Suspense>
  );
}
