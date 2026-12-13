import { Suspense } from "react";
import type { Metadata } from "next";

import { PublishApi } from "@/features/apis";

export const metadata: Metadata = { title: "Publier une API · Lakisaye" };

/** Publication et modification (?edit=slug) d'une API. */
export default function Route() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <PublishApi />
    </Suspense>
  );
}
