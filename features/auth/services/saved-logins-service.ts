import { api } from "@/lib/api/client";
import type { Schemas } from "@/lib/api/types";

/**
 * Comptes enregistrés sur cet appareil (connexion en un clic, changement de compte).
 * Le secret vit dans un cookie httpOnly géré par le serveur : le front ne le voit jamais.
 */
export type SavedLogin = Schemas["SavedLogin"];
export type SavedDevice = Schemas["SavedDevice"];
/** `mfa_required` : session pas encore ouverte, le code de double authentification est attendu. */
export type SavedLoginResult = Schemas["SavedLoginResult"];

const URL = "/api/v1/accounts/saved-logins/";
const DEVICES_URL = "/api/v1/accounts/me/saved-devices/";

/** Comptes enregistrés sur cet appareil (fonctionne sans être connecté). */
export function listSavedLogins(signal?: AbortSignal) {
    return api.get<SavedLogin[]>(URL, { signal });
}

/** Enregistre le compte connecté sur cet appareil. */
export function saveCurrentLogin() {
    return api.post<SavedLogin>(URL);
}

/** Ouvre la session d'un compte enregistré (ou bascule dessus). */
export function loginWithSavedLogin(id: string) {
    return api.post<SavedLoginResult>(`${URL}${id}/login/`);
}

/** Retire un compte de cet appareil. */
export function forgetSavedLogin(id: string) {
    return api.delete(`${URL}${id}/`);
}

/** Appareils sur lesquels le compte connecté est enregistré. */
export function listMySavedDevices(signal?: AbortSignal) {
    return api.get<SavedDevice[]>(DEVICES_URL, { signal });
}

/** Annule l'enregistrement du compte sur un appareil (celui-ci ou un autre). */
export function revokeSavedDevice(id: string) {
    return api.delete(`${DEVICES_URL}${id}/`);
}
