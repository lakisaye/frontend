"use client";

import type { ReactNode } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { usePathname } from "next/navigation";

import { isPublicRoute } from "@/lib/auth/redirect";

import { useSession } from "./SessionProvider";

/**
 * N'affiche le contenu d'une page privée qu'une fois la session confirmée.
 * Les pages publiques (ex. /technologies) s'affichent tout de suite.
 */
export function SessionGate({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { status, error, refresh } = useSession();

    if (isPublicRoute(pathname) || status === "authenticated") {
        return <>{children}</>;
    }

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

    // "loading", ou "unauthenticated" pendant la redirection vers /login.
    return (
        <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true">
            <span className="size-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
            <span className="sr-only">Vérification de la session…</span>
        </div>
    );
}
