import { Suspense } from "react";
import type { Metadata } from "next";

import { MissionForm } from "@/features/missions";
import { DetailSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = { title: "Modifier la mission · Lakisaye" };

/** Modifier une mission (/opportunites/missions/[id]/modifier) : son publieur. */
export default function Route(props: PageProps<"/opportunites/missions/[id]/modifier">) {
  return (
    <Suspense fallback={<DetailSkeleton label="Chargement de la mission" />}>
      <Resolved params={props.params} />
    </Suspense>
  );
}

async function Resolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MissionForm key={id} id={id} />;
}
