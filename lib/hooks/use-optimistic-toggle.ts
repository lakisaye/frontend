"use client";

import { useCallback, useEffect, useRef } from "react";

interface Handlers<TResult, TSnapshot> {
    /** Envoie l'état voulu au serveur. */
    send: (on: boolean) => Promise<TResult>;
    /** Réponse du serveur pour le dernier état voulu : elle fait foi. */
    onResult: (result: TResult) => void;
    /** Échec : on revient à l'état d'avant la rafale de clics. */
    onError: (snapshot: TSnapshot, error: unknown) => void;
}

/**
 * Bascule optimiste (favori, étoile, suivre, j'aime…) : l'interface change au clic,
 * le bouton reste cliquable pendant la requête, et les clics rapides ne se perdent pas.
 * Une seule requête à la fois ; à son retour, si l'utilisateur a changé d'avis entre-temps,
 * on envoie le dernier état voulu. Seule la réponse finale met à jour l'interface.
 *
 * Usage : mettre à jour l'interface, puis `toggle(next, étatAvant)`.
 */
export function useOptimisticToggle<TResult, TSnapshot>(handlers: Handlers<TResult, TSnapshot>) {
    const latest = useRef(handlers);
    useEffect(() => { latest.current = handlers; });
    const desired = useRef<boolean | null>(null);
    const snapshot = useRef<TSnapshot | null>(null);
    const running = useRef(false);

    return useCallback(async (on: boolean, before: TSnapshot) => {
        desired.current = on;
        if (running.current) return; // La requête en cours enverra ce nouvel état à son retour.
        running.current = true;
        snapshot.current = before;
        try {
            let sent: boolean | null = null;
            let result: TResult | undefined;
            while (sent !== desired.current) {
                sent = desired.current;
                result = await latest.current.send(sent);
            }
            latest.current.onResult(result as TResult);
        } catch (error) {
            latest.current.onError(snapshot.current as TSnapshot, error);
        } finally {
            running.current = false;
            desired.current = null;
            snapshot.current = null;
        }
    }, []);
}
