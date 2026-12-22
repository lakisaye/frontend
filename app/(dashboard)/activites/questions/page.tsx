import type { Metadata } from "next";

import { ActivityPage } from "@/features/activities/components/ActivityPage";
import { FollowedQuestions } from "@/features/qa";

export const metadata: Metadata = { title: "Questions suivies · Mes activités · Lakisaye" };

/** Mes activités › Questions suivies (/activites/questions). */
export default function Route() {
    return <ActivityPage section="questions"><FollowedQuestions /></ActivityPage>;
}
