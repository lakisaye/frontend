import type { Metadata } from "next";

import { MissionForm } from "@/features/missions";

export const metadata: Metadata = { title: "Publier une mission · Lakisaye" };

/** Publier une mission (/opportunites/missions/nouvelle) : tout membre connecté. */
export default function Route() {
  return <MissionForm />;
}
