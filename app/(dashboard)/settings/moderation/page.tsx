import type { Metadata } from "next";

import { ModerationSettings } from "@/features/moderation/components/SafetySettings";

export const metadata: Metadata = { title: "Signalements et décisions · Paramètres · Lakisaye" };

/** Suivi des signalements et décisions (/settings/moderation) — page privée. */
export default function Page() {
    return <ModerationSettings />;
}
