import { Suspense } from "react";
import type { Metadata } from "next";

import { HomeWithProjects } from "./HomeWithProjects";

export const metadata: Metadata = { title: "Fil d'actualité · Lakisaye" };

/** Page d'accueil (/home) — fil d'actualité des développeurs. */
export default function HomePage() {
  // ?tag=… est lu côté client : Suspense requis pour useSearchParams.
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse px-4 py-6" />}>
      <HomeWithProjects />
    </Suspense>
  );
}
