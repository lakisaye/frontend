import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { Collections } from "@/features/apis";

export const metadata: Metadata = { title: "Mes collections · Mes activités · Lakisaye" };

/** Mes activités › Mes collections (/activites/collections). */
export default function Route() {
    return <ActivityPage section="collections" header={false}><Collections /></ActivityPage>;
}
