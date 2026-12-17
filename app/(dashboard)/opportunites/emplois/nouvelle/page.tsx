import type { Metadata } from "next";

import { JobForm } from "@/features/opportunities";

export const metadata: Metadata = { title: "Publier une offre d'emploi · Lakisaye" };

/** Publier une offre d'emploi (/opportunites/emplois/nouvelle) : propriétaires et administrateurs d'organisation. */
export default function Route() {
  return <JobForm />;
}
