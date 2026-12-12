/**
 * Types des contrats du backend, générés depuis le schéma OpenAPI de Django.
 *
 * Ne pas modifier `schema.d.ts` à la main : le régénérer avec
 *   pnpm api:types   (le serveur Django doit tourner sur :8000)
 *
 * Usage : `import type { Schemas } from "@/lib/api/types";`
 *         `type Me = Schemas["Me"];`
 */
import type { components, paths } from "./schema";

export type Schemas = components["schemas"];
export type ApiPaths = paths;

/** Réponse paginée standard de DRF (common.pagination.StandardPagination). */
export interface Paginated<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}
