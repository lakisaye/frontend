import { Suspense } from "react";
import type { Metadata } from "next";

import { MyApis } from "@/features/apis";
import { ListSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Mes API · Lakisaye" };

/** Mes API et mes favoris. */
export default function Route() {
  return (
    <Suspense fallback={<ListSkeleton label="Chargement de vos API" aside={false} />}>
      <MyApis />
    </Suspense>
  );
}
