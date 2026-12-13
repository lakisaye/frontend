import { Suspense } from "react";
import type { Metadata } from "next";

import { CollectionPage } from "@/features/apis";

export const metadata: Metadata = { title: "Collection d'API · Lakisaye" };

/** Une collection d'API (/explore/collections/[id]). */
export default function Route(props: PageProps<"/explore/collections/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CollectionPage key={id} id={id} />;
}
