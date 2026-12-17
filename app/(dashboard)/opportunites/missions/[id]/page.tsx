import { Suspense } from "react";
import type { Metadata } from "next";

import { MissionDetail } from "@/features/missions";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Mission · Lakisaye" };

/** Fiche d'une mission (/opportunites/missions/[id]) : page publique. */
export default function Route(props: PageProps<"/opportunites/missions/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de la mission" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MissionDetail key={id} id={id} />;
}
