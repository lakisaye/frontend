import { api } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type { Paginated } from "@/features/collectives/types";
import type { CursorPage, Post } from "@/features/posts/types";

import type {
    EntryInput, EntryKind, Project, ProjectEvent, ProjectFilters, ProjectInput, ProjectMember, ProjectSummary, ProjectTechnology,
    Screenshot, TestLink, TestLinkInput, Tester, TesterInput, ToggleResult,
} from "../types";

const BASE = "/api/v1/projects";
const project = (slug: string) => `${BASE}/${slug}`;

export function listProjects(filters: ProjectFilters = {}, signal?: AbortSignal) {
    const { status, mine, starred, member, technology, search, sort, page } = filters;
    return api.get<Paginated<ProjectSummary>>(
        withQuery(`${BASE}/`, {
            status: status || undefined, mine: mine || undefined, starred: starred || undefined,
            member: member || undefined, technology: technology || undefined,
            search: search?.trim() || undefined, sort: sort === "recent" ? undefined : sort, page,
        }),
        { signal },
    );
}

export function listProjectTechnologies(signal?: AbortSignal) {
    return api.get<ProjectTechnology[]>(`${BASE}/technologies/`, { signal });
}

export function getProject(slug: string, signal?: AbortSignal) {
    return api.get<Project>(`${project(slug)}/`, { signal });
}

export function createProject(data: ProjectInput) {
    return api.post<Project>(`${BASE}/`, data);
}

export function updateProject(slug: string, data: Partial<ProjectInput>) {
    return api.patch<Project>(`${project(slug)}/`, data);
}

/** Archiver ou rouvrir (auteur) : rien n'est effacé. */
export function setProjectArchived(slug: string, archived: boolean) {
    return archived ? api.post<Project>(`${project(slug)}/archive/`) : api.delete<Project>(`${project(slug)}/archive/`);
}

/** Proposer le projet à un co-équipier (auteur). */
export function offerTransfer(slug: string, memberId: string) {
    return api.post<Project>(`${project(slug)}/transfer/`, { member_id: memberId });
}

export function acceptTransfer(slug: string) {
    return api.post<Project>(`${project(slug)}/transfer/accept/`);
}

/** Retirer sa proposition (auteur) ou la refuser (co-équipier). */
export function endTransfer(slug: string) {
    return api.delete<Project>(`${project(slug)}/transfer/`);
}

export function listProjectHistory(slug: string, page: number, signal?: AbortSignal) {
    return api.get<Paginated<ProjectEvent>>(withQuery(`${project(slug)}/history/`, { page }), { signal });
}

export function deleteProject(slug: string) {
    return api.delete<null>(`${project(slug)}/`);
}

export function setStar(slug: string, on: boolean) {
    return on ? api.put<ToggleResult>(`${project(slug)}/star/`) : api.delete<ToggleResult>(`${project(slug)}/star/`);
}

export function setProjectFollow(slug: string, on: boolean) {
    return on ? api.put<ToggleResult>(`${project(slug)}/follow/`) : api.delete<ToggleResult>(`${project(slug)}/follow/`);
}

// --- Équipe ---

export function inviteMember(slug: string, username: string) {
    return api.post<ProjectMember>(`${project(slug)}/team/invite/`, { username });
}

export function acceptInvitation(memberId: string) {
    return api.post<Project>(`${BASE}/team/${memberId}/accept/`);
}

/** Retirer un co-équipier, annuler / refuser une invitation ou quitter l'équipe. */
export function removeMember(memberId: string) {
    return api.delete<null>(`${BASE}/team/${memberId}/`);
}

// --- Journal ---

export function listJournal(slug: string, kind?: EntryKind | "", signal?: AbortSignal) {
    return api.get<CursorPage<Post>>(withQuery(`${project(slug)}/journal/`, { kind: kind || undefined }), { signal });
}

/** Page suivante du journal : l'URL `next` (curseur) renvoyée par le backend. */
export function listJournalPage(nextUrl: string, signal?: AbortSignal) {
    const url = new URL(nextUrl);
    return api.get<CursorPage<Post>>(`${url.pathname}${url.search}`, { signal });
}

export function addEntry(slug: string, data: EntryInput) {
    const body = new FormData();
    const { hashtags = [], images = [], ...fields } = data;
    for (const [key, value] of Object.entries(fields)) {
        if (value) body.append(key, value);
    }
    for (const tag of hashtags) body.append("hashtags", tag);
    for (const file of images) {
        body.append("images", file);
        body.append("alts", "");
    }
    return api.post<Post>(`${project(slug)}/journal/`, body);
}

export function setResolved(postId: string, resolved: boolean) {
    return api.patch<Post>(`${BASE}/entries/${postId}/`, { resolved });
}

// --- Liens de test, aperçus, testeurs ---

export function addTestLink(slug: string, data: TestLinkInput) {
    return api.post<TestLink>(`${project(slug)}/links/`, data);
}

export function deleteTestLink(id: string) {
    return api.delete<null>(`${BASE}/links/${id}/`);
}

export function addScreenshot(slug: string, data: { image: File; title: string; caption?: string }) {
    const body = new FormData();
    body.append("image", data.image);
    body.append("title", data.title);
    if (data.caption) body.append("caption", data.caption);
    return api.post<Screenshot>(`${project(slug)}/screenshots/`, body);
}

export function deleteScreenshot(id: string) {
    return api.delete<null>(`${BASE}/screenshots/${id}/`);
}

export function joinTesters(slug: string, data: TesterInput) {
    return api.post<Tester>(`${project(slug)}/testers/`, data);
}

export function leaveTesters(id: string) {
    return api.delete<null>(`${BASE}/testers/${id}/`);
}
