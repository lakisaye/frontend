import { api } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";

// Endpoints allauth headless (client "browser" : session par cookie).
// En cas d'échec, ces fonctions lèvent une ApiError { status, data }.
const AUTH = "/_allauth/browser/v1/auth";

export function loginService(data: Record<string, unknown>) {
    return api.post<unknown>(`${AUTH}/login`, data);
}

export function registerService(data: Record<string, unknown>) {
    return api.post<unknown>(`${AUTH}/signup`, data);
}

/** Session courante, ou null si l'utilisateur n'est pas connecté. */
export async function getAuthSession() {
    try {
        return await api.get<unknown>(`${AUTH}/session`);
    } catch (error) {
        if (isApiError(error) && !error.isNetworkError) {
            return null;
        }
        throw error;
    }
}

export function resendVerificationEmail() {
    return api.post<unknown>(`${AUTH}/email/verify/resend`);
}

export function verifyEmailCode(code: string) {
    return api.post<unknown>(`${AUTH}/email/verify`, { key: code });
}
