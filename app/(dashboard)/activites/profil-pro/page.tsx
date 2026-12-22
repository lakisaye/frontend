import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { ProfessionalProfile } from "@/features/opportunities";

export const metadata: Metadata = { title: "Profil professionnel · Mes activités · Lakisaye" };

/** Mes activités › Profil professionnel (/activites/profil-pro). */
export default function Route() {
    return <ActivityPage section="profil-pro"><ProfessionalProfile /></ActivityPage>;
}
