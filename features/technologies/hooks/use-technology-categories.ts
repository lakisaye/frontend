"use client";

import { useEffect, useState } from "react";

import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listTechnologyCategories } from "../services/technologies-service";
import type { TechnologyCategory } from "../types";

export function useTechnologyCategories() {
    const [categories, setCategories] = useState<TechnologyCategory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        listTechnologyCategories(controller.signal)
            .then((data) => {
                setCategories(data);
                setError(null);
            })
            .catch((err: unknown) => {
                if (!isAbortError(err)) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [attempt]);

    const retry = () => {
        setIsLoading(true);
        setError(null);
        setAttempt((n) => n + 1);
    };

    return { categories, isLoading, error, retry };
}
