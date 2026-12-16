import type { ReactNode } from "react";

/**
 * Informations communes aux textes légaux.
 *
 * LEGAL_VERSION doit rester égal à TERMS_VERSION côté backend (config/settings/base.py) :
 * c'est la version enregistrée sur le compte au moment de l'acceptation.
 */
export const LEGAL_VERSION = "2026-12-16";
export const LEGAL_UPDATED_LABEL = "16 décembre 2026";
export const BRAND = "Sangisa";

/**
 * Modèle en attente de relecture juridique : affiche un bandeau d'avertissement
 * et surligne les informations à compléter. Passer à false une fois les textes validés.
 */
export const LEGAL_DRAFT = true;

export interface LegalSection {
    id: string;
    title: string;
    content: ReactNode;
}

export interface LegalDocumentData {
    kind: "terms" | "privacy";
    title: string;
    summary: string;
    sections: LegalSection[];
}
