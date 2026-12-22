import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyMissionWork } from "@/features/missions/components/Activities";

export const metadata: Metadata = { title: "Participations · Mes activités · Lakisaye" };

/** Mes activités › Participations (/activites/missions). */
export default function Route() {
    return <ActivityPage section="missions"><MyMissionWork /></ActivityPage>;
}
