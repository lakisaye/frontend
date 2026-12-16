import type { Metadata } from "next";

import { DevicesSettings } from "@/features/accounts/components/AccountSettings";

export const metadata: Metadata = { title: "Appareils enregistrés · Paramètres · Lakisaye" };

/** Appareils enregistrés (/settings/devices) — page privée. */
export default function Page() {
    return <DevicesSettings />;
}
