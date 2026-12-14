/** Pages DRF numérotées (?page=2) : forme commune de toutes les listes paginées. */
export interface NumberedPage<T> {
    count: number;
    next?: string | null;
    results: T[];
}

/** `getNextPageParam` pour une liste paginée par numéro (« Afficher plus »). */
export function nextPageNumber<T>(last: NumberedPage<T>, all: NumberedPage<T>[]): number | undefined {
    return last.next ? all.length + 1 : undefined;
}

/** Aplatit les pages d'une requête infinie, sans doublon si la liste a bougé entre deux pages. */
export function flattenPages<T extends { id: string }>(pages: NumberedPage<T>[] | undefined): T[] {
    const seen = new Set<string>();
    return (pages ?? []).flatMap((page) => page.results).filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
    });
}

/**
 * Modifie en cache une liste paginée (requête infinie) : `change` reçoit tous les éléments
 * et renvoie la nouvelle liste (ajout, remplacement, suppression) ; le total (s'il existe) suit la différence.
 * Convient aux pages numérotées comme aux pages à curseur.
 * À passer à `queryClient.setQueryData(clé, editPages(…))`.
 */
export function editPages<T, P extends { results: T[]; count?: number }>(change: (items: T[]) => T[]) {
    return <D extends { pages: P[]; pageParams: unknown[] }>(data: D | undefined): D | undefined => {
        if (!data || data.pages.length === 0) return data;
        const before = data.pages.flatMap((page) => page.results);
        const after = change(before);
        const delta = after.length - before.length;
        // Les éléments ajoutés vont en tête de la première page ; les autres pages gardent leur taille.
        const sizes = data.pages.map((page) => page.results.length);
        sizes[0] = Math.max(0, sizes[0] + delta);
        let offset = 0;
        const pages = data.pages.map((page, i) => {
            const results = after.slice(offset, offset + sizes[i]);
            offset += sizes[i];
            return page.count === undefined ? { ...page, results } : { ...page, count: page.count + delta, results };
        });
        // S'il reste des éléments (cas limite), ils vont à la dernière page.
        if (offset < after.length) pages[pages.length - 1].results.push(...after.slice(offset));
        return { ...data, pages };
    };
}
