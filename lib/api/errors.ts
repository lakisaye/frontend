/**
 * Erreur unique renvoyée par la couche API.
 *
 * - `status` : code HTTP (0 si le serveur est injoignable).
 * - `data`   : corps JSON renvoyé par le backend (DRF ou allauth), ou null.
 */
export class ApiError<TData = unknown> extends Error {
    readonly status: number;
    readonly data: TData | null;

    constructor(status: number, data: TData | null, message?: string) {
        super(message ?? extractMessage(data) ?? defaultMessage(status));
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }

    get isNetworkError() {
        return this.status === 0;
    }

    get isUnauthorized() {
        return this.status === 401;
    }

    get isForbidden() {
        return this.status === 403;
    }

    get isNotFound() {
        return this.status === 404;
    }

    get isValidationError() {
        return this.status === 400;
    }
}

export function isApiError(error: unknown): error is ApiError {
    return error instanceof ApiError;
}

/** Message lisible pour l'utilisateur, quelle que soit l'erreur. */
export function getErrorMessage(error: unknown): string {
    if (isApiError(error)) {
        return error.message;
    }
    return "Une erreur inattendue est survenue.";
}

/**
 * Erreurs de champ au format DRF : { "champ": ["message", ...] }.
 * Renvoie { champ: "premier message" } pour alimenter react-hook-form.
 */
export function getFieldErrors(error: unknown): Record<string, string> {
    if (!isApiError(error) || !isRecord(error.data)) {
        return {};
    }

    const fields: Record<string, string> = {};
    for (const [field, value] of Object.entries(error.data)) {
        if (Array.isArray(value) && typeof value[0] === "string") {
            fields[field] = value[0];
        }
    }
    return fields;
}

function extractMessage(data: unknown): string | undefined {
    if (!isRecord(data)) {
        return undefined;
    }

    // DRF : { "detail": "..." }
    if (typeof data.detail === "string") {
        return data.detail;
    }

    // allauth headless : { "errors": [{ "message": "..." }] }
    if (Array.isArray(data.errors)) {
        const messages = data.errors
            .map((item: unknown) => (isRecord(item) && typeof item.message === "string" ? item.message : null))
            .filter((message): message is string => message !== null);
        if (messages.length > 0) {
            return messages.join(" ");
        }
    }

    // DRF : { "non_field_errors": ["..."] }
    if (Array.isArray(data.non_field_errors) && typeof data.non_field_errors[0] === "string") {
        return data.non_field_errors[0];
    }

    return undefined;
}

function defaultMessage(status: number): string {
    if (status === 0) return "Serveur injoignable. Vérifiez votre connexion.";
    if (status === 400) return "Certaines informations sont invalides.";
    if (status === 401) return "Vous devez être connecté.";
    if (status === 403) return "Vous n'avez pas l'autorisation d'effectuer cette action.";
    if (status === 404) return "Ressource introuvable.";
    if (status === 429) return "Trop de tentatives. Réessayez dans quelques instants.";
    if (status >= 500) return "Erreur du serveur. Réessayez plus tard.";
    return "Une erreur est survenue.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}
