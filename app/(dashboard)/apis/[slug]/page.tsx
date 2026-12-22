import { Suspense } from "react";
import type { Metadata } from "next";

import { apiMetadata } from "@/lib/seo/pages";

import { ApiPage } from "@/features/apis";
import { DetailSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/apis/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return apiMetadata(slug);
}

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
