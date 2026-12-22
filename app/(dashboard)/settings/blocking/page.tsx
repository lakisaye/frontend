import type { Metadata } from "next";

import { BlockingSettings } from "@/features/moderation/components/SafetySettings";

export const metadata: Metadata = { title: "Blocages · Paramètres · Lakisaye" };

/** Membres bloqués et masqués (/settings/blocking) — page privée. */
export default function Page() {
    return <BlockingSettings />;
}
