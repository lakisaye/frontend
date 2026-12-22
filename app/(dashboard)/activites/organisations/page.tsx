import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyOrganizationsPanel } from "@/features/organizations";

export const metadata: Metadata = { title: "Mes organisations · Mes activités · Lakisaye" };

/** Mes activités › Mes organisations (/activites/organisations). */
export default function Route() {
    return <ActivityPage section="organisations"><MyOrganizationsPanel /></ActivityPage>;
}
