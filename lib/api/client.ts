import { isServer } from "@tanstack/react-query";

import { ApiError } from "./errors";
import { getQueryClient } from "./query-client";

/**
 * Après une écriture réussie (création, j'aime, adhésion…), tout le cache est marqué
 * « périmé » sans rien recharger : la page courante garde ses mises à jour locales,
 * et les autres pages se rafraîchissent en arrière-plan quand on y revient.
 */
function markCacheStale() {
    if (isServer) return;
    void getQueryClient().invalidateQueries({ refetchType: "none" });
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** Adresse absolue d'un chemin du backend (formulaires envoyés par le navigateur). */
export const backendUrl = (path: string) => new URL(path, API_URL).toString();

if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL n'est pas configurée");
}

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS", "TRACE"];

/**
 * Jeton CSRF de Django (aussi utilisé pour les formulaires envoyés hors fetch,
 * ex. la redirection vers Google / GitHub).
 */
export async function getCsrfToken(): Promise<string> {
    const response = await fetch(
        new URL("/csrf/", API_URL),
        {
            method: "GET",
            credentials: "include",
        }
    );

    if (!response.ok) {
        throw new Error("Impossible de récupérer le token CSRF");
    }

    const data = await response.json();

    return data.csrfToken;
}

/**
 * Fetch personnaliser pour le csrf envant d'effectuer les requettes POST, PUT, PATCH, DELETE
 * @param endpoint 
 * @param options 
 * @returns 
 */
export async function apiFetch(
    endpoint: string,
    options: RequestInit = {}
) {
    const method = (options.method || "GET").toUpperCase();

    const headers = new Headers(options.headers);

    headers.set("Accept", "application/json");

    // FormData (upload de fichiers) : le navigateur pose lui-même le Content-Type multipart.
    if (options.body && !(options.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }

    // CSRF pour les requêtes qui modifient les données
    if (!SAFE_METHODS.includes(method)) {
        const csrfToken = await getCsrfToken();

        headers.set("X-CSRFToken", csrfToken);
    }

    const url = new URL(endpoint, API_URL);

    return fetch(url, {
        ...options,
        method,
        headers,
        credentials: "include",
    });
}

/**
 * Requête API typée : renvoie le corps JSON, ou lève une `ApiError`
 * (statut HTTP + corps) si la réponse n'est pas 2xx ou si le serveur est injoignable.
 *
 * C'est la fonction à utiliser dans les services `features/<domaine>/services`.
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    let response: Response;

    try {
        response = await apiFetch(endpoint, options);
    } catch (error) {
        // Requête annulée volontairement (AbortController) : ce n'est pas une panne réseau.
        if (error instanceof DOMException && error.name === "AbortError") {
            throw error;
        }
        throw new ApiError(0, null);
    }

    // 204 No Content (ex. DELETE) : pas de corps à lire.
    const data: unknown = response.status === 204
        ? null
        : await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(response.status, data);
    }

    if (!SAFE_METHODS.includes((options.method || "GET").toUpperCase())) {
        markCacheStale();
    }

    return data as T;
}

/** Raccourcis par méthode HTTP. `body` est sérialisé en JSON, sauf FormData. */
export const api = {
    get: <T>(endpoint: string, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "GET" }),

    post: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "POST", body: toBody(body) }),

    patch: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "PATCH", body: toBody(body) }),

    put: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "PUT", body: toBody(body) }),

    delete: <T = null>(endpoint: string, options?: RequestInit) =>
        apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};

function toBody(body: unknown): BodyInit | undefined {
    if (body === undefined) return undefined;
    if (body instanceof FormData) return body;
    return JSON.stringify(body);
}
