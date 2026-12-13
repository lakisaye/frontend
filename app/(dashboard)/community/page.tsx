import { Suspense } from "react";
import type { Metadata } from "next";

import { CommunityHub } from "@/features/collectives";

export const metadata: Metadata = { title: "Communauté · Lakisaye" };

/** Communauté (/community) — collectifs et Q&R publiques, lisibles sans compte. */
export default function CommunityPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <CommunityHub />
    </Suspense>
  );
}
