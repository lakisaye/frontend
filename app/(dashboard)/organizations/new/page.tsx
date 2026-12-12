import type { Metadata } from "next";

import { CreateOrganizationPage } from "@/features/organizations";

export const metadata: Metadata = { title: "Créer une organisation · Lakisaye" };

/** Création d'une organisation (/organizations/new) — réservé aux membres connectés. */
export default function NewOrganizationPage() {
  return <CreateOrganizationPage />;
}
