import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { TeamsWorkspace } from "@/features/missions";

export const metadata: Metadata = { title: "Équipes · Mes activités · Lakisaye" };

/** Mes activités › Équipes (/activites/equipes). */
export default function Route() {
    return <ActivityPage section="equipes" header={false}><TeamsWorkspace /></ActivityPage>;
}
