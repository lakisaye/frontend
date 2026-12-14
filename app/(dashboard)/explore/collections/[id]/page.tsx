import { Suspense } from "react";
import type { Metadata } from "next";

import { CollectionPage } from "@/features/apis";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Collection d'API · Lakisaye" };

/** Une collection d'API (/explore/collections/[id]). */
export default function Route(props: PageProps<"/explore/collections/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de la collection" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CollectionPage key={id} id={id} />;
}
