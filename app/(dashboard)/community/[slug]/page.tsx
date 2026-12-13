import { Suspense } from "react";
import type { Metadata } from "next";

import { CollectivePage } from "@/features/collectives";

export const metadata: Metadata = { title: "Collectif · Lakisaye" };

/** Page d'un collectif (/community/[slug]). */
export default function CollectiveRoute(props: PageProps<"/community/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CollectivePage key={slug} slug={slug} />;
}
