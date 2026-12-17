import { Suspense } from "react";
import type { Metadata } from "next";

import { JobForm } from "@/features/opportunities";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Modifier l'offre · Lakisaye" };

/** Modifier une offre d'emploi (/opportunites/emplois/[id]/modifier) : gestionnaires de l'organisation. */
export default function Route(props: PageProps<"/opportunites/emplois/[id]/modifier">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de l'offre" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobForm key={id} id={id} />;
}
