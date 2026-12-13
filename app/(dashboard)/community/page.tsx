import type { Metadata } from "next";

import { CommunityHub } from "@/features/collectives";

export const metadata: Metadata = { title: "Communauté · Lakisaye" };

/** Communauté (/community) — collectifs, publics en lecture. */
export default function CommunityPage() {
  return <CommunityHub />;
}
