import type { Metadata } from "next";

import { DeleteAccount } from "@/features/accounts/components/DeleteAccount";

export const metadata: Metadata = { title: "Supprimer mon compte · Paramètres · Lakisaye" };

/** Suppression du compte (/settings/delete) — page privée. */
export default function Page() {
    return <DeleteAccount />;
}
