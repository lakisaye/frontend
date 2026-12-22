import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyPublishedMissions } from "@/features/missions/components/Activities";
import { MyJobOffers } from "@/features/opportunities/components/Activities";

export const metadata: Metadata = { title: "Mes annonces · Mes activités · Lakisaye" };

/** Mes activités › Mes annonces (/activites/annonces). */
export default function Route() {
    return <ActivityPage section="annonces"><MyPublishedMissions /><MyJobOffers /></ActivityPage>;
}
