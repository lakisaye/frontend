"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { getOrganization, listMembers } from "../services/organizations-service";
import type { Membership, Organization } from "../types";

type Status = "loading" | "ready" | "not-found" | "error";

/** Charge une organisation et ses membres ; `reload` relit les deux (ex. après une adhésion). */
export function useOrganization(slug: string) {
    const [organization, setOrganization] = useState<Organization | null>(null);
    const [members, setMembers] = useState<Membership[]>([]);
    const [status, setStatus] = useState<Status>("loading");
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        Promise.all([getOrganization(slug, controller.signal), listMembers(slug, controller.signal)])
            .then(([org, people]) => {
                setOrganization(org);
                setMembers(people);
                setStatus("ready");
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                if (isApiError(err) && err.status === 404) {
                    setStatus("not-found");
                } else {
                    setError(getErrorMessage(err));
                    setStatus("error");
                }
            });
        return () => controller.abort();
    }, [slug, attempt]);

    /** Relecture silencieuse (sans repasser par le squelette). */
    const reload = useCallback(() => setAttempt((n) => n + 1), []);

    return { organization, setOrganization, members, setMembers, status, error, reload };
}
