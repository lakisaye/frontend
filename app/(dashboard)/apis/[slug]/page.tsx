import { Suspense } from "react";
import type { Metadata } from "next";

import { ApiPage } from "@/features/apis";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "API · Lakisaye" };

/** Fiche d'une API (/apis/[slug]). */
export default function Route(props: PageProps<"/apis/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de l'API" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ApiPage key={slug} slug={slug} />;
}
