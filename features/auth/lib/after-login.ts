import { getOnboardingStatus } from "@/features/onboarding/services/onboarding-service";
import { DEFAULT_AUTHENTICATED_ROUTE, safeNextPath } from "@/lib/auth/redirect";

import { listSavedLogins } from "../services/saved-logins-service";

/** Comptes pour lesquels l'utilisateur a répondu « Pas maintenant » sur cet appareil. */
const DECLINED_KEY = "sangisa_save_login_declined";

function declinedUsernames(): string[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(DECLINED_KEY) ?? "[]");
        return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
    } catch {
        return [];
    }
}

/** « Pas maintenant » : on ne repose plus la question pour ce compte sur cet appareil. */
export function declineSaveLogin(username: string) {
    try {
        const list = new Set(declinedUsernames());
        list.add(username.toLowerCase());
        localStorage.setItem(DECLINED_KEY, JSON.stringify([...list]));
    } catch {
        // stockage indisponible : la question sera reposée, sans gravité.
    }
}

/** Page où aller juste après l'ouverture de session (onboarding, ?next= ou accueil). */
export async function homeAfterLogin(next: string | null): Promise<string> {
    // Configuration du compte pas encore faite (ni passée) : onboarding d'abord.
    const onboarded = await getOnboardingStatus().then((status) => status.completed, () => true);
    if (!onboarded) return "/onboarding";
    return safeNextPath(next) ?? DEFAULT_AUTHENTICATED_ROUTE;
}

/**
 * Après une connexion par mot de passe : propose d'enregistrer le compte sur cet appareil
 * (page /save-login), sauf s'il l'est déjà ou si l'utilisateur a déjà répondu « Pas maintenant ».
 */
export async function destinationAfterPasswordLogin(username: string | undefined, next: string | null) {
    const destination = await homeAfterLogin(next);
    const declined = !!username && declinedUsernames().includes(username.toLowerCase());
    if (declined) return destination;

    const alreadySaved = await listSavedLogins().then(
        (saved) => saved.some((item) => item.is_current),
        () => true, // en cas d'erreur, on ne bloque pas l'utilisateur avec une question
    );
    return alreadySaved ? destination : `/save-login?next=${encodeURIComponent(destination)}`;
}
