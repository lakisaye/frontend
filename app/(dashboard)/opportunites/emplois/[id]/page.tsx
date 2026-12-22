import { Suspense } from "react";
import type { Metadata } from "next";

import { jobMetadata } from "@/lib/seo/pages";

import { JobDetail } from "@/features/opportunities";
import { DetailSkeleton } from "@/components/shared/skeletons";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/opportunites/emplois/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return jobMetadata(id);
}

/** Fiche d'une offre d'emploi (/opportunites/emplois/[id]) : page publique. */
export default function Route(props: PageProps<"/opportunites/emplois/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de l'offre" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobDetail key={id} id={id} />;
}
