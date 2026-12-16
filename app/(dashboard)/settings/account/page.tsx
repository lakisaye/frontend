import type { Metadata } from "next";

import { AccountInfoSettings } from "@/features/accounts/components/AccountSettings";

export const metadata: Metadata = { title: "Informations personnelles · Paramètres · Lakisaye" };

/** Informations personnelles (/settings/account) — page privée. */
export default function Page() {
    return <AccountInfoSettings />;
}
