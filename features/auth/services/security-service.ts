/**
 * Sécurité du compte (décision 23), via allauth headless (client « browser ») :
 * double authentification, réauthentification, changement d'e-mail, Google / GitHub.
 * Contrats hors schéma OpenAPI : types écrits à la main (voir ../types/auth-type.ts).
 */
import { api, backendUrl, getCsrfToken } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";

import type { AllauthResponse } from "../types/auth-type";

const BASE = "/_allauth/browser/v1";
const AUTH = `${BASE}/auth`;
const ACCOUNT = `${BASE}/account`;

// --- Types --------------------------------------------------------------------------

export interface TotpAuthenticator {
    type: "totp";
    created_at: number;
    last_used_at: number | null;
}

export interface RecoveryCodesAuthenticator {
    type: "recovery_codes";
    created_at: number;
    last_used_at: number | null;
    total_code_count: number;
    unused_code_count: number;
    unused_codes?: string[];
}

export type Authenticator = TotpAuthenticator | RecoveryCodesAuthenticator;

export interface TotpSetup {
    secret: string;
    totp_url: string;
}

export interface EmailAddress {
    email: string;
    primary: boolean;
    verified: boolean;
}

export interface Provider {
    id: "google" | "github" | string;
    name: string;
}

export interface ProviderAccount {
    uid: string;
    display: string;
    provider: Provider;
}

type Data<T> = { status: number; data: T; meta?: Record<string, unknown> };

// --- Réauthentification (actions sensibles, valable 5 minutes) ------------------------

/** Flux de réauthentification proposés par allauth quand une action en exige une (401). */
export function reauthFlows(error: unknown): string[] {
    if (!isApiError(error) || error.status !== 401) return [];
    const body = error.data as AllauthResponse | null;
    if (!body?.meta?.is_authenticated) return [];
    return (body.data?.flows ?? []).map((flow) => flow.id)
        .filter((id) => ["reauthenticate", "mfa_reauthenticate", "reauthenticate_by_code"].includes(id));
}

export const reauthenticate = (password: string) => api.post<AllauthResponse>(`${AUTH}/reauthenticate`, { password });
export const reauthenticateWithCode = (code: string) => api.post<AllauthResponse>(`${AUTH}/2fa/reauthenticate`, { code });
export const requestReauthEmailCode = () => api.post<AllauthResponse>(`${AUTH}/reauthenticate/code/request`);
export const confirmReauthEmailCode = (code: string) => api.post<AllauthResponse>(`${AUTH}/reauthenticate/code/confirm`, { code });

// --- Double authentification ----------------------------------------------------------

/** Code de l'application ou code de secours, à l'étape « mfa_authenticate » de la connexion. */
export const completeTwoFactorLogin = (code: string) => api.post<AllauthResponse>(`${AUTH}/2fa/authenticate`, { code });

export async function listAuthenticators(signal?: AbortSignal): Promise<Authenticator[]> {
    return (await api.get<Data<Authenticator[]>>(`${ACCOUNT}/authenticators`, { signal })).data;
}

/** Secret à scanner (l'application n'est pas encore activée : allauth répond 404 + meta). */
export async function getTotpSetup(): Promise<TotpSetup | null> {
    try {
        await api.get(`${ACCOUNT}/authenticators/totp`);
        return null; // déjà activée
    } catch (error) {
        if (isApiError(error) && error.status === 404) {
            const meta = (error.data as { meta?: TotpSetup } | null)?.meta;
            if (meta?.secret) return { secret: meta.secret, totp_url: meta.totp_url };
        }
        throw error;
    }
}

export const activateTotp = (code: string) => api.post(`${ACCOUNT}/authenticators/totp`, { code });
export const deactivateTotp = () => api.delete(`${ACCOUNT}/authenticators/totp`);

export async function getRecoveryCodes(): Promise<RecoveryCodesAuthenticator> {
    return (await api.get<Data<RecoveryCodesAuthenticator>>(`${ACCOUNT}/authenticators/recovery-codes`)).data;
}

export async function regenerateRecoveryCodes(): Promise<RecoveryCodesAuthenticator> {
    return (await api.post<Data<RecoveryCodesAuthenticator>>(`${ACCOUNT}/authenticators/recovery-codes`)).data;
}

// --- Changement d'e-mail ----------------------------------------------------------------

export async function listEmails(signal?: AbortSignal): Promise<EmailAddress[]> {
    return (await api.get<Data<EmailAddress[]>>(`${ACCOUNT}/email`, { signal })).data;
}

/** Envoie un code à 6 chiffres à la nouvelle adresse (réauthentification exigée). */
export const requestEmailChange = (email: string) => api.post<Data<EmailAddress[]>>(`${ACCOUNT}/email`, { email });
export const confirmEmailChange = (code: string) => api.post<AllauthResponse>(`${AUTH}/email/verify`, { key: code });
export const resendEmailChangeCode = (email: string) => api.put(`${ACCOUNT}/email`, { email });
export const cancelEmailChange = (email: string) => api.delete(`${ACCOUNT}/email`, { body: JSON.stringify({ email }) });

// --- Google / GitHub ---------------------------------------------------------------------

/** Fournisseurs configurés côté serveur (aucun : boutons cachés). */
export async function listProviders(signal?: AbortSignal): Promise<Provider[]> {
    const config = await api.get<Data<{ socialaccount?: { providers?: Provider[] } }>>(`${BASE}/config`, { signal });
    return config.data.socialaccount?.providers ?? [];
}

export async function listProviderAccounts(signal?: AbortSignal): Promise<ProviderAccount[]> {
    return (await api.get<Data<ProviderAccount[]>>(`${ACCOUNT}/providers`, { signal })).data;
}

export const disconnectProvider = (account: ProviderAccount) =>
    api.delete(`${ACCOUNT}/providers`, { body: JSON.stringify({ provider: account.provider.id, account: account.uid }) });

/**
 * Part chez Google / GitHub : formulaire POST envoyé par le navigateur (allauth y répond
 * par une redirection). `callbackPath` : page du front où revenir ensuite.
 */
export async function redirectToProvider(provider: string, process: "login" | "connect", callbackPath: string) {
    const csrf = await getCsrfToken();
    const form = document.createElement("form");
    form.method = "POST";
    form.action = backendUrl(`${AUTH}/provider/redirect`);
    const fields = {
        provider, process, csrfmiddlewaretoken: csrf,
        callback_url: new URL(callbackPath, window.location.origin).toString(),
    };
    for (const [name, value] of Object.entries(fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
}

/** Premier passage par Google / GitHub : nom d'utilisateur et conditions. */
export const completeProviderSignup = (data: { username: string; email: string; terms: boolean }) =>
    api.post<AllauthResponse>(`${AUTH}/provider/signup`, data);
