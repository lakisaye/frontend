import { Suspense } from "react";
import type { Metadata } from "next";

import { MissionManagement } from "@/features/missions";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Gérer la mission · Lakisaye" };

/** Tableau de gestion d'une mission (/opportunites/missions/[id]/gestion) : son publieur. */
export default function Route(props: PageProps<"/opportunites/missions/[id]/gestion">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de la mission" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MissionManagement key={id} id={id} />;
}
