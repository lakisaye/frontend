"use client";

import { useState } from "react";
import type { InfiniteData } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";

import type { Paginated } from "@/features/collectives/types";
import { useLoginGuard } from "@/features/apis/components/shared";
import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";

import { missionKeys } from "./queries";
import { setMissionSaved } from "./services/missions-service";
import type { Mission, MissionSummary } from "./types";

/** Enregistrer / retirer une mission : affiché tout de suite partout, annulé si le serveur refuse. */
export function useToggleMissionSave() {
    const queryClient = useQueryClient();
    const requireLogin = useLoginGuard();
    const [error, setError] = useState<string | null>(null);

    const apply = (id: string, saved: boolean) => {
        const mark = <T extends MissionSummary>(m: T): T => (m.id === id ? { ...m, is_saved: saved } : m);
        updateCachedLists<InfiniteData<Paginated<MissionSummary>>>(queryClient, missionKeys.lists(),
            (data) => ({ ...data, pages: data.pages.map((page) => ({ ...page, results: page.results.map(mark) })) }));
        queryClient.setQueryData<Mission>(missionKeys.detail(id), (m) => (m ? mark(m) : m));
        queryClient.setQueriesData<MissionSummary[]>({ queryKey: [...missionKeys.all, "similar"] }, (list) => list?.map(mark));
    };

    const toggle = async (mission: Pick<MissionSummary, "id" | "is_saved">) => {
        if (requireLogin()) return;
        setError(null);
        const next = !mission.is_saved;
        apply(mission.id, next);
        try {
            await setMissionSaved(mission.id, next);
            void queryClient.invalidateQueries({
                queryKey: missionKeys.lists(), refetchType: "none",
                predicate: (query) => (query.queryKey[2] as { saved?: boolean } | undefined)?.saved === true,
            });
        } catch (err) {
            apply(mission.id, !next);
            setError(getErrorMessage(err));
        }
    };

    return { toggle, error };
}
