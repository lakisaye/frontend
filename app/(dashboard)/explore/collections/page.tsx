import { Suspense } from "react";
import type { Metadata } from "next";

import { Collections } from "@/features/apis";

export const metadata: Metadata = { title: "Mes collections · Lakisaye" };

/** Mes collections d'API. */
export default function Route() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Collections />
    </Suspense>
  );
}
