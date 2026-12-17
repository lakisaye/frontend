import type { Metadata } from "next";

import { ProfessionalProfile } from "@/features/opportunities";

export const metadata: Metadata = { title: "Profil professionnel · Lakisaye" };

/** Profil professionnel (/opportunites/profil) : dossier de candidature et CV enregistrés. */
export default function Route() {
  return <ProfessionalProfile />;
}
