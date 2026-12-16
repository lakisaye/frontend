import { Suspense } from "react";
import type { Metadata } from "next";

import { Playground } from "@/features/apis";
import { ListSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "API Playground · Lakisaye" };

/** Playground (?api=slug&endpoint=id) : requêtes réelles relayées par le serveur. */
export default function Route() {
  return (
    <Suspense fallback={<ListSkeleton label="Chargement du playground" />}>
      <Playground />
    </Suspense>
  );
}
