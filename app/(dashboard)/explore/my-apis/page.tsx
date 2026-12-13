import { Suspense } from "react";
import type { Metadata } from "next";

import { MyApis } from "@/features/apis";

export const metadata: Metadata = { title: "Mes API · Lakisaye" };

/** Mes API et mes favoris. */
export default function Route() {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <MyApis />
    </Suspense>
  );
}
