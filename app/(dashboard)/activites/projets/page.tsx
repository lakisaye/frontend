import { Suspense } from "react";
import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { MyProjects } from "@/features/projects";

export const metadata: Metadata = { title: "Mes projets · Mes activités · Lakisaye" };

/** Mes activités › Mes projets (/activites/projets). */
export default function Route() {
    return <ActivityPage section="projets"><Suspense><MyProjects /></Suspense></ActivityPage>;
}
