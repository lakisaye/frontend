"use client";

import { useEffect, useRef } from "react";
import { useQueryClient, type FetchQueryOptions, type QueryKey } from "@tanstack/react-query";

/** Délai d'intention : un simple passage de la souris sur une grille ne déclenche rien. */
const INTENT_DELAY_MS = 120;

/**
 * Précharge les données d'une page (fiche projet, collectif…) quand l'utilisateur
 * survole ou cible au clavier la carte qui y mène : à l'arrivée, la page lit le cache
 * et s'affiche sans attente. À étaler sur l'élément racine de la carte.
 */
export function usePrefetchOnIntent<TData, TKey extends QueryKey>(
    options: FetchQueryOptions<TData, Error, TData, TKey>,
) {
    const queryClient = useQueryClient();
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const latest = useRef(options);
    useEffect(() => { latest.current = options; });
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const cancel = () => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
    };
    const start = () => {
        cancel();
        // prefetchQuery ne relance rien si la donnée en cache est encore fraîche.
        timer.current = setTimeout(() => void queryClient.prefetchQuery(latest.current), INTENT_DELAY_MS);
    };

    return { onPointerEnter: start, onPointerLeave: cancel, onFocus: start };
}
