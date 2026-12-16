import type { Metadata } from "next";

import { LegalDocument, TERMS } from "@/features/legal";

export const metadata: Metadata = {
    title: "Conditions d'utilisation — Sangisa",
    description: "Les règles d'utilisation de Sangisa : compte, contenus, catalogue d'API, modération.",
};

/** Conditions d'utilisation (/terms) — page publique. */
export default function TermsPage() {
    return <LegalDocument document={TERMS} />;
}
