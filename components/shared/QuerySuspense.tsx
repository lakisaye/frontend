"use client";

import { Component, Suspense, useSyncExternalStore, type ReactNode } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";

const subscribe = () => () => {};

/**
 * Frontière de chargement d'un composant précis (colonne latérale, bloc secondaire…) :
 * ses enfants lisent leurs données avec `useSuspenseQuery`, et seul ce bloc affiche
 * son squelette pendant le chargement ; le reste de la page est déjà interactif.
 *
 * Rendu côté client uniquement : sur le serveur (et à l'hydratation), le squelette.
 * Les requêtes privées partent ainsi du navigateur, avec le cookie de session.
 */
export function QuerySuspense({ fallback, errorFallback = null, children }: {
    fallback: ReactNode;
    /** Affiché si le chargement échoue ; rien par défaut (bloc secondaire masqué). */
    errorFallback?: ReactNode;
    children: ReactNode;
}) {
    const mounted = useSyncExternalStore(subscribe, () => true, () => false);
    if (!mounted) return <>{fallback}</>;
    return (
        <QueryErrorResetBoundary>
            {({ reset }) => (
                <QueryErrorBoundary fallback={errorFallback} onReset={reset}>
                    <Suspense fallback={fallback}>{children}</Suspense>
                </QueryErrorBoundary>
            )}
        </QueryErrorResetBoundary>
    );
}

class QueryErrorBoundary extends Component<
    { fallback: ReactNode; onReset: () => void; children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentWillUnmount() {
        // Au prochain montage, la requête en erreur sera retentée.
        if (this.state.failed) this.props.onReset();
    }

    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}
