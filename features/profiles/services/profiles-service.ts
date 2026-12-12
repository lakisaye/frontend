import { api } from "@/lib/api/client";

import type {
    Education,
    EducationInput,
    Experience,
    ExperienceInput,
    Profile,
    ProfileLink,
    ProfileLinkInput,
    ProfileSkill,
    ProfileUpdate,
    SectionKey,
    SkillInput,
} from "../types";

const BASE = "/api/v1/profiles";
const ME = `${BASE}/me/`;

export function getProfile(username: string, signal?: AbortSignal) {
    return api.get<Profile>(`${BASE}/${encodeURIComponent(username)}/`, { signal });
}

export function getMyProfile(signal?: AbortSignal) {
    return api.get<Profile>(ME, { signal });
}

export function updateMyProfile(data: ProfileUpdate) {
    return api.patch<Profile>(ME, data);
}

export function uploadAvatar(file: File) {
    const body = new FormData();
    body.append("avatar", file);
    return api.put<Profile>(`${ME}avatar/`, body);
}

export function deleteAvatar() {
    return api.delete<null>(`${ME}avatar/`);
}

export function replaceSkills(skills: SkillInput[]) {
    return api.put<ProfileSkill[]>(`${ME}skills/`, { skills });
}

// --- Sections ordonnées ------------------------------------------------------

type SectionItem = { experiences: Experience; educations: Education; links: ProfileLink };
type SectionInput = { experiences: ExperienceInput; educations: EducationInput; links: ProfileLinkInput };

export function createSectionItem<K extends SectionKey>(section: K, data: SectionInput[K]) {
    return api.post<SectionItem[K]>(`${ME}${section}/`, data);
}

export function updateSectionItem<K extends SectionKey>(section: K, id: string, data: Partial<SectionInput[K]>) {
    return api.patch<SectionItem[K]>(`${ME}${section}/${id}/`, data);
}

export function deleteSectionItem(section: SectionKey, id: string) {
    return api.delete<null>(`${ME}${section}/${id}/`);
}

export function reorderSection(section: SectionKey, ids: string[]) {
    return api.post<null>(`${ME}${section}/reorder/`, { ids });
}
