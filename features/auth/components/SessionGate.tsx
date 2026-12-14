"use client";

import type { ReactNode } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { usePathname } from "next/navigation";

import { isPublicRoute } from "@/lib/auth/redirect";

import { useSession } from "./SessionProvider";

/**
 * N'affiche le contenu d'une page privée qu'une fois la session confirmée.
 * Les pages publiques (ex. /technologies) s'affichent tout de suite.
 *
 * Pendant la vérification (« loading »), la page privée s'affiche déjà : le proxy
 * a garanti la présence d'un cookie de session. Ainsi :
 * - la page charge ses données en parallèle de la vérification, sans attente en chaîne ;
 * - Next.js peut la pré-rendre et valider la navigation instantanée (sinon le segment est « dropped »).
 * Une session expirée ou invalide masque la page et renvoie vers /login.
 */
export function SessionGate({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { status, error, refresh } = useSession();

    if (isPublicRoute(pathname) || status === "authenticated" || status === "loading") {
        return <>{children}</>;
    }

    return <SessionPending status={status} error={error} refresh={refresh} />;
}

function SessionPending({ status, error, refresh }: Pick<ReturnType<typeof useSession>, "status" | "error" | "refresh">) {
    if (status === "error") {
        return (
            <div role="alert" className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                <AlertCircle className="size-6 text-red-600" />
                <p className="text-sm text-red-700">{error}</p>
                <button
                    type="button"
                    onClick={() => void refresh()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100"
                >
                    <RotateCcw className="size-4" /> Réessayer
                </button>
            </div>
        );
    }

    // "unauthenticated" : redirection vers /login en cours.
    return (
        <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true">
            <span className="size-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            <span className="sr-only">Redirection vers la connexion…</span>
        </div>
    );
}
