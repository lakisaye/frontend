type QueryValue = string | number | boolean | null | undefined;

/**
 * Ajoute des paramètres de requête à un chemin d'API.
 * Les valeurs vides (undefined, null, "") sont ignorées.
 *
 * withQuery("/api/v1/technologies/", { search: "dj", page: 2 })
 *   → "/api/v1/technologies/?search=dj&page=2"
 */
export function withQuery(path: string, params: Record<string, QueryValue>): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        search.set(key, String(value));
    }
    const query = search.toString();
    return query ? `${path}?${query}` : path;
}

export function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === "AbortError";
}
