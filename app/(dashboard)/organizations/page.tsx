import type { Metadata } from "next";

import { OrganizationsDirectory } from "@/features/organizations";

export const metadata: Metadata = { title: "Organisations · Lakisaye" };

/** Annuaire des organisations (/organizations) — public ; « Mes organisations » si connecté. */
export default function OrganizationsPage() {
  return <OrganizationsDirectory />;
}
