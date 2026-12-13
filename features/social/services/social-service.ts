import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { DirectoryFilters, Member, MemberPage, SocialStats } from "../types";

const BASE = "/api/v1/social";
const user = (username: string) => `${BASE}/users/${encodeURIComponent(username)}`;

export function getSocialStats(username: string, signal?: AbortSignal) {
    return api.get<SocialStats>(`${user(username)}/`, { signal });
}

/** Suivre (`on`) ou ne plus suivre ; renvoie les compteurs à jour. */
export function setFollowing(username: string, on: boolean) {
    return on ? api.put<SocialStats>(`${user(username)}/follow/`) : api.delete<SocialStats>(`${user(username)}/follow/`);
}

export function listFollowers(username: string, page = 1, signal?: AbortSignal) {
    return api.get<MemberPage>(withQuery(`${user(username)}/followers/`, { page }), { signal });
}

export function listFollowing(username: string, page = 1, signal?: AbortSignal) {
    return api.get<MemberPage>(withQuery(`${user(username)}/following/`, { page }), { signal });
}

export function listMembers(filters: DirectoryFilters & { page?: number } = {}, signal?: AbortSignal) {
    const { search, skill, location, available, page } = filters;
    return api.get<MemberPage>(
        withQuery(`${BASE}/members/`, { search: search?.trim(), skill, location: location?.trim(), available: available || undefined, page }),
        { signal },
    );
}

export function listSuggestions(signal?: AbortSignal) {
    return api.get<Member[]>(`${BASE}/suggestions/`, { signal });
}
