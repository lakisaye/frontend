import { Suspense } from "react";
import type { Metadata } from "next";

import { ApiPage } from "@/features/apis";

export const metadata: Metadata = { title: "API · Lakisaye" };

/** Fiche d'une API (/apis/[slug]). */
export default function Route(props: PageProps<"/apis/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-72 max-w-7xl animate-pulse px-4 py-8" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ApiPage key={slug} slug={slug} />;
}
