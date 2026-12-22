import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { SavedPosts } from "@/features/posts/components/SavedPosts";

export const metadata: Metadata = { title: "Publications enregistrées · Mes activités · Lakisaye" };

/** Mes activités › Publications enregistrées (/activites/publications). */
export default function Route() {
    return <ActivityPage section="publications"><SavedPosts /></ActivityPage>;
}
