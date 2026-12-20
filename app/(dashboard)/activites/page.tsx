import type { Metadata } from "next";

import { SavedPosts } from "@/features/posts/components/SavedPosts";

export const metadata: Metadata = { title: "Mes activités · Lakisaye" };

/** Mes activités (/activites) : publications enregistrées depuis le fil. */
export default function ActivitiesPage() {
  return <SavedPosts />;
}
