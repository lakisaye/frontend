const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL n'est pas configurée");
}

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS", "TRACE"];

/**
 * La fonction qui recupere le token csrf
 * @returns 
 */
async function getCsrfToken(): Promise<string> {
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

    if (options.body) {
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
