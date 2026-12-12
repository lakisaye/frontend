/**
 * Transmet le code validé de /forgot-password à /reset-password.
 *
 * sessionStorage : propre à l'onglet, effacé à la fermeture. Le code est de toute façon
 * lié à la session Django de ce navigateur et expire au bout de 15 minutes.
 */
const KEY = "lakisaye_password_reset";

interface ResetDraft {
    email: string;
    code: string;
}

export function saveResetDraft(draft: ResetDraft) {
    try {
        sessionStorage.setItem(KEY, JSON.stringify(draft));
    } catch {
        // stockage indisponible (navigation privée stricte…) : l'utilisateur recommencera.
    }
}

export function loadResetDraft(): ResetDraft | null {
    try {
        const raw = sessionStorage.getItem(KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        if (
            parsed && typeof parsed === "object"
            && typeof (parsed as ResetDraft).code === "string"
            && typeof (parsed as ResetDraft).email === "string"
        ) {
            return parsed as ResetDraft;
        }
    } catch {
        // ignore
    }
    return null;
}

export function clearResetDraft() {
    try {
        sessionStorage.removeItem(KEY);
    } catch {
        // ignore
    }
}
