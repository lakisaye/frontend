import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyApplications } from "@/features/opportunities/components/Activities";

export const metadata: Metadata = { title: "Candidatures · Mes activités · Lakisaye" };

/** Mes activités › Candidatures (/activites/candidatures). */
export default function Route() {
    return <ActivityPage section="candidatures"><MyApplications /></ActivityPage>;
}
