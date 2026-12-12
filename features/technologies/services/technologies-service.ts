import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { PaginatedTechnologies, TechnologyCategory, TechnologyFilters } from "../types";

const BASE = "/api/v1/technologies/";

export function listTechnologyCategories(signal?: AbortSignal) {
    return api.get<TechnologyCategory[]>(`${BASE}categories/`, { signal });
}

export function listTechnologies(
    filters: TechnologyFilters & { page?: number; pageSize?: number } = {},
    signal?: AbortSignal,
) {
    const { search, category, kind, page, pageSize } = filters;
    return api.get<PaginatedTechnologies>(
        withQuery(BASE, { search: search?.trim(), category, kind, page, page_size: pageSize }),
        { signal },
    );
}
