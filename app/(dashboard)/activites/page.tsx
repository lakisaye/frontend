import type { Metadata } from "next";

import { ActivityHome } from "@/features/activities/components/ActivityHome";

export const metadata: Metadata = { title: "Mes activités · Lakisaye" };

/** Accueil du tableau de bord « Mes activités » (/activites). */
export default function ActivitiesHomePage() {
    return <ActivityHome />;
}
