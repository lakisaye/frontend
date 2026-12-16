import type { Metadata } from "next";

import { SettingsHome } from "@/features/accounts/components/settings/SettingsHome";

export const metadata: Metadata = { title: "Paramètres et confidentialité · Lakisaye" };

/** Accueil des paramètres (/settings) — page privée. */
export default function SettingsHomePage() {
    return <SettingsHome />;
}
