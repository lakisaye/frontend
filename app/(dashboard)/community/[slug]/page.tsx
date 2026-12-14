import { Suspense } from "react";
import type { Metadata } from "next";

import { CollectivePage } from "@/features/collectives";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Collectif · Lakisaye" };

/** Page d'un collectif (/community/[slug]). */
export default function CollectiveRoute(props: PageProps<"/community/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement du collectif" cover />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CollectivePage key={slug} slug={slug} />;
}
