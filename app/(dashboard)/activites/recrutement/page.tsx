import { Suspense } from "react";
import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { RecruitmentBoard } from "@/features/opportunities";

export const metadata: Metadata = { title: "Recrutement · Mes activités · Lakisaye" };

/** Mes activités › Recrutement (/activites/recrutement). */
export default function Route() {
    return <ActivityPage section="recrutement" header={false} wide><Suspense><RecruitmentBoard /></Suspense></ActivityPage>;
}
