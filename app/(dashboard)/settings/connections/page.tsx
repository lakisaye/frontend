import type { Metadata } from "next";

import { ConnectionsSettings } from "@/features/accounts/components/AccountSettings";

export const metadata: Metadata = { title: "Comptes liés · Paramètres · Lakisaye" };

/** Comptes liés (/settings/connections) — page privée. */
export default function Page() {
    return <ConnectionsSettings />;
}
