import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { SavedMissions } from "@/features/missions/components/Activities";
import { SavedJobs } from "@/features/opportunities/components/Activities";
import { FollowedOrganizations } from "@/features/organizations";

export const metadata: Metadata = { title: "Favoris · Mes activités · Lakisaye" };

/** Mes activités › Favoris (/activites/favoris). */
export default function Route() {
    return <ActivityPage section="favoris"><SavedMissions /><SavedJobs /><FollowedOrganizations /></ActivityPage>;
}
