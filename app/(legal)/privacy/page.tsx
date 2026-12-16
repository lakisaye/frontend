import type { Metadata } from "next";

import { LegalDocument, PRIVACY } from "@/features/legal";

export const metadata: Metadata = {
    title: "Politique de confidentialité — Sangisa",
    description: "Les données collectées par Sangisa, leur utilisation, leur conservation et vos droits.",
};

/** Politique de confidentialité (/privacy) — page publique. */
export default function PrivacyPage() {
    return <LegalDocument document={PRIVACY} />;
}
