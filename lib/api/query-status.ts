import { isApiError } from "./errors";

export type LoadStatus = "loading" | "ready" | "not-found" | "error";

/**
 * Traduit l'état d'une requête TanStack Query vers le statut utilisé par les pages
 * (squelette, contenu, « introuvable », erreur). Une donnée déjà en cache reste affichée
 * même si sa mise à jour en arrière-plan échoue.
 */
export function loadStatus(query: { data: unknown; isError: boolean; error: unknown }, notFound = [404]): LoadStatus {
    if (query.data !== undefined) return "ready";
    if (!query.isError) return "loading";
    return isApiError(query.error) && notFound.includes(query.error.status) ? "not-found" : "error";
}
