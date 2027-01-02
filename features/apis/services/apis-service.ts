import { api as http } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";

import type {
    Api, ApiCategoryCount, ApiEvent, ApiFilters, ApiInput, ApiSummary, Collection, CollectionDetail, CollectionInput,
    Discussion, DiscussionInput, Endpoint, EndpointInput, FavoriteResult, MyApiStats, Plan, PlanInput, ProjectApi,
    ProjectApiList, ApiRelation, PlaygroundCall, PlaygroundInput, PlaygroundResult, PlaygroundStats, Provider, ProviderFollowResult, Reply, Review, ReviewInput, Version, VersionInput,
} from "../types";

const BASE = "/api/v1/apis";
const one = (slug: string) => `${BASE}/${slug}`;

export function listApis(filters: ApiFilters = {}, signal?: AbortSignal) {
    const { search, sort, favorites, mine, page, ...rest } = filters;
    return http.get<Paginated<ApiSummary>>(
        withQuery(`${BASE}/`, {
            ...rest, search: search?.trim() || undefined, sort: sort === "recent" ? undefined : sort,
            favorites: favorites || undefined, mine: mine || undefined, page,
        }),
        { signal },
    );
}

export const listApiCategories = (signal?: AbortSignal) => http.get<ApiCategoryCount[]>(`${BASE}/categories/`, { signal });
export const getMyApiStats = (signal?: AbortSignal) => http.get<MyApiStats>(`${BASE}/mine/stats/`, { signal });

export const getApi = (slug: string, signal?: AbortSignal) => http.get<Api>(`${one(slug)}/`, { signal });
export const createApi = (data: ApiInput) => http.post<Api>(`${BASE}/`, data);
export const updateApi = (slug: string, data: Partial<ApiInput>) => http.patch<Api>(`${one(slug)}/`, data);
export const deleteApi = (slug: string) => http.delete(`${one(slug)}/`);
export const setApiArchived = (slug: string, archived: boolean) =>
    archived ? http.post<Api>(`${one(slug)}/archive/`) : http.delete<Api>(`${one(slug)}/archive/`);
export const listApiHistory = (slug: string, page = 1, signal?: AbortSignal) =>
    http.get<Paginated<ApiEvent>>(withQuery(`${one(slug)}/history/`, { page }), { signal });

export function setApiFavorite(slug: string, on: boolean) {
    return on ? http.put<FavoriteResult>(`${one(slug)}/favorite/`) : http.delete<FavoriteResult>(`${one(slug)}/favorite/`);
}

export const addEndpoint = (slug: string, data: EndpointInput) => http.post<Endpoint>(`${one(slug)}/endpoints/`, data);
export const updateEndpoint = (id: string, data: Partial<EndpointInput>) => http.patch<Endpoint>(`${BASE}/endpoints/${id}/`, data);
export const deleteEndpoint = (id: string) => http.delete(`${BASE}/endpoints/${id}/`);
export const addPlan = (slug: string, data: PlanInput) => http.post<Plan>(`${one(slug)}/plans/`, data);
export const deletePlan = (id: string) => http.delete(`${BASE}/plans/${id}/`);
export const addVersion = (slug: string, data: VersionInput) => http.post<Version>(`${one(slug)}/versions/`, data);
export const deleteVersion = (id: string) => http.delete(`${BASE}/versions/${id}/`);

export const listReviews = (slug: string, page = 1, signal?: AbortSignal) =>
    http.get<Paginated<Review>>(withQuery(`${one(slug)}/reviews/`, { page }), { signal });
export const saveReview = (slug: string, data: ReviewInput) => http.post<Review>(`${one(slug)}/reviews/`, data);
export const deleteReview = (id: string) => http.delete(`${BASE}/reviews/${id}/`);

export const listDiscussions = (slug: string, page = 1, signal?: AbortSignal) =>
    http.get<Paginated<Discussion>>(withQuery(`${one(slug)}/discussions/`, { page }), { signal });
export const startDiscussion = (slug: string, data: DiscussionInput) => http.post<Discussion>(`${one(slug)}/discussions/`, data);
export const deleteDiscussion = (id: string) => http.delete(`${BASE}/discussions/${id}/`);
/** Réponse (contenu Tiptap de Comment Box), ou sous-réponse à `parent`. */
export const replyToDiscussion = (id: string, content_json: unknown, parent?: string) =>
    http.post<Reply>(`${BASE}/discussions/${id}/replies/`, { content_json, parent: parent ?? null });
/** Ajoute ou retire la réaction du membre connecté ; renvoie le résumé à jour. */
export const toggleReplyReaction = (id: string, emoji: string) =>
    http.post<{ emoji: string; count: number; reacted: boolean }[]>(`${BASE}/replies/${id}/reactions/`, { emoji });
export const deleteReply = (id: string) => http.delete(`${BASE}/replies/${id}/`);

export const listProviders = (search = "", signal?: AbortSignal) =>
    http.get<Provider[]>(withQuery(`${BASE}/providers/`, { search: search.trim() || undefined }), { signal });
export function setProviderFollow(slug: string, on: boolean) {
    const path = `${BASE}/providers/${slug}/follow/`;
    return on ? http.put<ProviderFollowResult>(path) : http.delete<ProviderFollowResult>(path);
}

export const listCollections = (signal?: AbortSignal) => http.get<Collection[]>(`${BASE}/collections/`, { signal });
export const getCollection = (id: string, signal?: AbortSignal) => http.get<CollectionDetail>(`${BASE}/collections/${id}/`, { signal });
export const createCollection = (data: CollectionInput) => http.post<Collection>(`${BASE}/collections/`, data);
export const updateCollection = (id: string, data: Partial<CollectionInput>) => http.patch<CollectionDetail>(`${BASE}/collections/${id}/`, data);
export const deleteCollection = (id: string) => http.delete(`${BASE}/collections/${id}/`);
export const addToCollection = (id: string, slug: string) => http.post<CollectionDetail>(`${BASE}/collections/${id}/apis/`, { api: slug });
export const removeFromCollection = (id: string, slug: string) => http.delete<CollectionDetail>(`${BASE}/collections/${id}/apis/${slug}/`);

export const listProjectApis = (project: string, signal?: AbortSignal) =>
    http.get<ProjectApiList>(withQuery(`${BASE}/project-links/`, { project }), { signal });
export const linkProjectApi = (project: string, api: string, relation: ApiRelation) =>
    http.post<ProjectApi>(`${BASE}/project-links/`, { project, api, relation });
export const unlinkProjectApi = (id: string) => http.delete(`${BASE}/project-links/${id}/`);

// --- Playground : appel relayé par le serveur, historique (30 jours), statistiques ---------
export const runPlayground = (slug: string, data: PlaygroundInput) =>
    http.post<PlaygroundResult>(`${one(slug)}/playground/`, data);
export const listPlaygroundHistory = (apiSlug = "", signal?: AbortSignal) =>
    http.get<Paginated<PlaygroundCall>>(withQuery(`${BASE}/playground/history/`, { api: apiSlug || undefined, page_size: 100 }), { signal });
export const clearPlaygroundHistory = (apiSlug = "") =>
    http.delete(withQuery(`${BASE}/playground/history/`, { api: apiSlug || undefined }));
export const deletePlaygroundCall = (id: string) => http.delete(`${BASE}/playground/history/${id}/`);
export const getPlaygroundStats = (slug: string, days: 7 | 30, signal?: AbortSignal) =>
    http.get<PlaygroundStats>(withQuery(`${one(slug)}/playground/stats/`, { days }), { signal });
