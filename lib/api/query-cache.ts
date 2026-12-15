import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Applique un changement (vote, favori, étoile, j'aime…) à toutes les entrées en cache d'une même
 * famille de listes (`queryKey` est un préfixe : toutes les recherches et tous les filtres).
 *
 * Une lecture partie AVANT le changement le réafficherait à l'envers en arrivant (ex. une recherche
 * tapée pendant un vote) : ces lectures en cours sont relancées. Les autres ne sont pas rechargées.
 * Toutes les entrées de la famille doivent avoir la même forme de données.
 */
export function updateCachedLists<D>(queryClient: QueryClient, queryKey: QueryKey, change: (data: D) => D | undefined) {
    queryClient.setQueriesData<D>({ queryKey }, (data) => (data === undefined ? data : change(data)));
    const inFlight = queryClient.getQueryCache().findAll({ queryKey, fetchStatus: "fetching" });
    if (inFlight.length === 0) return;
    // Une lecture encore sans données n'est pas relancée par `invalidateQueries` (elle est réutilisée
    // telle quelle) : on l'annule d'abord, puis on relit.
    const predicate = (query: (typeof inFlight)[number]) => inFlight.includes(query);
    void queryClient.cancelQueries({ queryKey, predicate })
        .then(() => queryClient.invalidateQueries({ queryKey, predicate }));
}
