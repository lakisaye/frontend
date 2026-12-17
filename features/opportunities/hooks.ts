"use client";

import { useEffect, useState } from "react";
import type { InfiniteData } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";

import type { Paginated } from "@/features/collectives/types";
import { useLoginGuard } from "@/features/apis/components/shared";
import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";

import { jobKeys } from "./queries";
import { setJobSaved } from "./services/jobs-service";
import type { Job, JobSummary } from "./types";

/**
 * Enregistrer / retirer une offre : changement affiché tout de suite partout (listes, fiche,
 * offres similaires), annulé si le serveur refuse. Visiteur : renvoyé vers la connexion.
 */
export function useToggleSave() {
    const queryClient = useQueryClient();
    const requireLogin = useLoginGuard();
    const [error, setError] = useState<string | null>(null);

    const apply = (id: string, saved: boolean) => {
        const mark = <T extends JobSummary>(job: T): T => (job.id === id ? { ...job, is_saved: saved } : job);
        updateCachedLists<InfiniteData<Paginated<JobSummary>>>(queryClient, jobKeys.lists(),
            (data) => ({ ...data, pages: data.pages.map((page) => ({ ...page, results: page.results.map(mark) })) }));
        queryClient.setQueryData<Job>(jobKeys.detail(id), (job) => (job ? mark(job) : job));
        queryClient.setQueriesData<JobSummary[]>({ queryKey: [...jobKeys.all, "similar"] }, (list) => list?.map(mark));
    };

    const toggle = async (job: Pick<JobSummary, "id" | "is_saved">) => {
        if (requireLogin()) return;
        setError(null);
        const next = !job.is_saved;
        apply(job.id, next);
        try {
            await setJobSaved(job.id, next);
            // La liste « Enregistrées » change de contenu : relue à la prochaine visite.
            void queryClient.invalidateQueries({
                queryKey: jobKeys.lists(), refetchType: "none",
                predicate: (query) => (query.queryKey[2] as { saved?: boolean } | undefined)?.saved === true,
            });
        } catch (err) {
            apply(job.id, !next);
            setError(getErrorMessage(err));
        }
    };

    return { toggle, error };
}

/** Valeur retardée (recherche saisie au clavier). */
export function useDebounced<T>(value: T, delay = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}
