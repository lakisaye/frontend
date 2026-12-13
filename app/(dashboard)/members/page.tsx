import type { Metadata } from "next";

import { MembersDirectory } from "@/features/social";

export const metadata: Metadata = { title: "Développeurs · Lakisaye" };

/** Annuaire des développeurs (/members) — public. */
export default function MembersPage() {
  return <MembersDirectory />;
}
