"use client";

import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { getMyProfile, getProfile } from "../services/profiles-service";
import type { Profile } from "../types";

type Status = "loading" | "ready" | "not-found" | "error";

/**
 * Charge un profil : le mien (`username` absent) ou celui d'un membre.
 * `setProfile` permet aux éditeurs de mettre la page à jour sans recharger.
 */
export function useProfile(username?: string) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [status, setStatus] = useState<Status>("loading");
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const request = username ? getProfile(username, controller.signal) : getMyProfile(controller.signal);
        request
            .then((data) => {
                setProfile(data);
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
    }, [username, attempt]);

    const reload = useCallback(() => {
        setStatus("loading");
        setAttempt((n) => n + 1);
    }, []);

    return { profile, setProfile, status, error, reload };
}
