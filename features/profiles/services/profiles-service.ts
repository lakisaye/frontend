import { api } from "@/lib/api/client";

import type {
    Achievement,
    AchievementInput,
    Certification,
    CertificationInput,
    Education,
    EducationInput,
    Experience,
    ExperienceInput,
    GeneralSkill,
    GeneralSkillInput,
    KeySkill,
    KeySkillInput,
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

type SectionItem = {
    experiences: Experience; educations: Education; links: ProfileLink;
    general_skills: GeneralSkill; achievements: Achievement; certifications: Certification;
    key_skills: KeySkill;
};
type SectionInput = {
    experiences: ExperienceInput; educations: EducationInput; links: ProfileLinkInput;
    general_skills: GeneralSkillInput; achievements: AchievementInput; certifications: CertificationInput;
    key_skills: KeySkillInput;
};

/** Chemin d'API de chaque section (les noms composés sont en kebab-case dans l'URL). */
const SECTION_PATH: Record<SectionKey, string> = {
    experiences: "experiences",
    educations: "educations",
    links: "links",
    general_skills: "general-skills",
    achievements: "achievements",
    certifications: "certifications",
    key_skills: "key-skills",
};

export function createSectionItem<K extends SectionKey>(section: K, data: SectionInput[K]) {
    return api.post<SectionItem[K]>(`${ME}${SECTION_PATH[section]}/`, data);
}

export function updateSectionItem<K extends SectionKey>(section: K, id: string, data: Partial<SectionInput[K]>) {
    return api.patch<SectionItem[K]>(`${ME}${SECTION_PATH[section]}/${id}/`, data);
}

export function deleteSectionItem(section: SectionKey, id: string) {
    return api.delete<null>(`${ME}${SECTION_PATH[section]}/${id}/`);
}

export function reorderSection(section: SectionKey, ids: string[]) {
    return api.post<null>(`${ME}${SECTION_PATH[section]}/reorder/`, { ids });
}
