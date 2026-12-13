import type { Metadata } from "next";

import { ProjectsCatalog } from "@/features/projects";

export const metadata: Metadata = { title: "Projets · Lakisaye" };

/** Catalogue des projets (/projects) — lisible sans compte (projets publics). */
export default function ProjectsPage() {
  return <ProjectsCatalog />;
}
