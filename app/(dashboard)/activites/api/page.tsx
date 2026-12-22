import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyApis } from "@/features/apis";

export const metadata: Metadata = { title: "Mes API · Mes activités · Lakisaye" };

/** Mes activités › Mes API (/activites/api). */
export default function Route() {
    return <ActivityPage section="api" header={false}><MyApis /></ActivityPage>;
}
