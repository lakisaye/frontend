import type { Metadata } from "next";

import { SecuritySettings } from "@/features/accounts/components/AccountSettings";

export const metadata: Metadata = { title: "Mot de passe et sécurité · Paramètres · Lakisaye" };

/** Mot de passe et sécurité (/settings/security) — page privée. */
export default function Page() {
    return <SecuritySettings />;
}
