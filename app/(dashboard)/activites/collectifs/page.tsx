import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyCollectives } from "@/features/collectives";

export const metadata: Metadata = { title: "Mes collectifs · Mes activités · Lakisaye" };

/** Mes activités › Mes collectifs (/activites/collectifs). */
export default function Route() {
    return <ActivityPage section="collectifs"><MyCollectives /></ActivityPage>;
}
