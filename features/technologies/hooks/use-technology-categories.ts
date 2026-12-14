"use client";

import { useQuery } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";

import { technologyCategoriesQuery } from "../queries";

export function useTechnologyCategories() {
    const query = useQuery(technologyCategoriesQuery());

    return {
        categories: query.data ?? [],
        isLoading: query.isLoading,
        error: query.error ? getErrorMessage(query.error) : null,
        retry: () => void query.refetch(),
    };
}
