"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE, isPublicRoute, loginUrlFor } from "@/lib/auth/redirect";

import { getAuthSession, logoutService } from "../services/auth-service";
import type { AuthUser } from "../types/auth-type";

type SessionStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface SessionContextValue {
    status: SessionStatus;
    user: AuthUser | null;
    error: string | null;
    /** Relit la session auprès du backend (ex. après une modification du compte). */
    refresh: () => Promise<void>;
    logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Session de l'utilisateur, lue auprès d'allauth au montage.
 * Sur une page privée, une session absente ou expirée renvoie vers /login.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [status, setStatus] = useState<SessionStatus>("loading");
    const [user, setUser] = useState<AuthUser | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            const session = await getAuthSession();
            if (session?.meta?.is_authenticated && session.data?.user) {
                setUser(session.data.user);
                setStatus("authenticated");
            } else {
                setUser(null);
                setStatus("unauthenticated");
            }
            setError(null);
        } catch (err) {
            setError(getErrorMessage(err));
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        // Chargement initial : les setState ont lieu après la réponse réseau.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    useEffect(() => {
        if (status === "unauthenticated" && !isPublicRoute(pathname)) {
            router.replace(loginUrlFor(pathname));
        }
    }, [status, pathname, router]);

    const logout = useCallback(async () => {
        await logoutService();
        // Rechargement complet : vide tout l'état client de l'utilisateur précédent,
        // et évite que la redirection automatique ajoute un ?next= après une déconnexion volontaire.
        window.location.assign(LOGIN_ROUTE);
    }, []);

    const value = useMemo(
        () => ({ status, user, error, refresh: load, logout }),
        [status, user, error, load, logout],
    );

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
    const context = useContext(SessionContext);
    if (!context) {
        throw new Error("useSession doit être utilisé dans un <SessionProvider>.");
    }
    return context;
}

/** Initiales affichées dans l'avatar : « Ada Lovelace » → « AL », « ada » → « AD ». */
export function initialsOf(user: Pick<AuthUser, "display" | "username"> | null): string {
    if (!user) return "";
    const words = (user.display || user.username).trim().split(/\s+/).filter(Boolean);
    const letters = words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? "").slice(0, 2);
    return letters.toUpperCase();
}
