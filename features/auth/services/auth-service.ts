import { api } from "@/lib/api/client";
import { ApiError, isApiError } from "@/lib/api/errors";

import { isFlowPending, type AllauthResponse } from "../types/auth-type";

// Endpoints allauth headless (client "browser" : session par cookie).
// En cas d'échec, ces fonctions lèvent une ApiError { status, data }.
const AUTH = "/_allauth/browser/v1/auth";

export function loginService(data: Record<string, unknown>) {
    return api.post<AllauthResponse>(`${AUTH}/login`, data);
}

export function registerService(data: Record<string, unknown>) {
    return api.post<AllauthResponse>(`${AUTH}/signup`, data);
}

/** Session courante, ou null si l'utilisateur n'est pas connecté. */
export async function getAuthSession() {
    try {
        return await api.get<AllauthResponse>(`${AUTH}/session`);
    } catch (error) {
        if (isApiError(error) && !error.isNetworkError) {
            return null;
        }
        throw error;
    }
}

/** Ferme la session. allauth répond 401 (« plus authentifié ») : c'est le succès attendu. */
export async function logoutService() {
    try {
        await api.delete(`${AUTH}/session`);
    } catch (error) {
        if (isApiError(error) && error.status === 401) return;
        throw error;
    }
}

export function resendVerificationEmail() {
    return api.post<AllauthResponse>(`${AUTH}/email/verify/resend`);
}

export function verifyEmailCode(code: string) {
    return api.post<AllauthResponse>(`${AUTH}/email/verify`, { key: code });
}

// --- Mot de passe oublié (code à 6 chiffres par email) ----------------------

/**
 * Demande un code de réinitialisation. allauth répond 401 avec le flow
 * `password_reset_by_code` en attente — y compris pour un email inconnu
 * (anti-énumération) : on ne révèle donc jamais si le compte existe.
 */
export async function requestPasswordReset(email: string): Promise<void> {
    try {
        await api.post<AllauthResponse>(`${AUTH}/password/request`, { email });
    } catch (error) {
        if (isApiError(error) && error.status === 401 && isFlowPending(error.data as AllauthResponse, "password_reset_by_code")) {
            return;
        }
        throw error;
    }
}

/** Vérifie le code reçu (sans changer le mot de passe). */
export function checkPasswordResetCode(code: string) {
    return api.get<AllauthResponse>(`${AUTH}/password/reset`, {
        headers: { "X-Password-Reset-Key": code },
    });
}

/** Définit le nouveau mot de passe. 401 = réinitialisé, l'utilisateur doit se reconnecter. */
export async function resetPassword(code: string, password: string): Promise<void> {
    try {
        await api.post<AllauthResponse>(`${AUTH}/password/reset`, { key: code, password });
    } catch (error) {
        if (isApiError(error) && error.status === 401) return;
        throw error;
    }
}

/** 409 = aucune demande de réinitialisation en cours dans cette session (code expiré, autre navigateur…). */
export function isResetProcessMissing(error: unknown): boolean {
    return error instanceof ApiError && error.status === 409;
}
