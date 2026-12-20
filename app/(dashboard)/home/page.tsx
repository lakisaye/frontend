import { Suspense } from "react";
import type { Metadata } from "next";

import { HomeWithProjects } from "./HomeWithProjects";
import { FeedSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Fil d'actualité · Lakisaye" };

/** Page d'accueil (/home) — fil d'actualité des développeurs. */
export default function HomePage() {
  // ?q=… (recherche préremplie) est lu côté client : Suspense requis pour useSearchParams.
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <HomeWithProjects />
    </Suspense>
  );
}
