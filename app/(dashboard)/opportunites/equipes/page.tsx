import type { Metadata } from "next";

import { TeamsWorkspace } from "@/features/missions";

export const metadata: Metadata = { title: "Équipes · Lakisaye" };

/** Page Gestion des équipes de compétition (/opportunites/equipes). */
export default function TeamsPage() {
    return <TeamsWorkspace />;
}
