import { Suspense } from "react";
import type { Metadata } from "next";

import { collectiveMetadata } from "@/lib/seo/pages";

import { CollectivePage } from "@/features/collectives";
import { DetailSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/community/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return collectiveMetadata(slug);
}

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
