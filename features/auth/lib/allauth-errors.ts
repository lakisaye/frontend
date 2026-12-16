import { getErrorMessage, isApiError } from "@/lib/api/errors";

import type { AllauthResponse } from "../types/auth-type";

export interface SplitErrors<F extends string> {
    /** Messages à afficher sous un champ précis du formulaire. */
    fieldErrors: Partial<Record<F, string>>;
    /** Message général (bandeau en haut du formulaire), ou null. */
    formError: string | null;
}

/**
 * Répartit les erreurs d'une réponse allauth entre les champs du formulaire et un message général.
 *
 * - erreur liée à un champ listé dans `fields` → sous ce champ ;
 * - toute autre erreur (champ non affiché, erreur globale) → message général ;
 * - pas de corps exploitable (serveur injoignable, 429, 500…) → message lisible selon le statut.
 *
 * Ainsi aucune erreur n'est perdue : si le backend répond une erreur, l'utilisateur la voit.
 */
export function splitAllauthErrors<F extends string>(error: unknown, fields: readonly F[]): SplitErrors<F> {
    const body = isApiError(error) ? (error.data as AllauthResponse | null) : null;
    const items = Array.isArray(body?.errors) ? body.errors : [];

    if (items.length === 0) {
        return { fieldErrors: {}, formError: getErrorMessage(error) };
    }

    const fieldErrors: Partial<Record<F, string>> = {};
    const general: string[] = [];
    for (const item of items) {
        const message = item.message || "Valeur invalide.";
        const param = item.param as F | undefined;
        if (param && fields.includes(param) && !fieldErrors[param]) {
            fieldErrors[param] = message;
        } else if (!general.includes(message)) {
            general.push(message);
        }
    }
    return { fieldErrors, formError: general.length ? general.join(" ") : null };
}
