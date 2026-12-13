import { Suspense } from "react";
import type { Metadata } from "next";

import { Providers } from "@/features/apis";

export const metadata: Metadata = { title: "Fournisseurs d'API · Lakisaye" };

/** Fournisseurs d'API : organisations et membres. */
export default function Route() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Providers />
    </Suspense>
  );
}
