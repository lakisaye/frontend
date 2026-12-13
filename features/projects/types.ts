import type { Schemas } from "@/lib/api/types";

export type Project = Schemas["Project"];
export type ProjectSummary = Schemas["ProjectSummary"];
export type ProjectMember = Schemas["ProjectMember"];
export type ProjectStatus = Schemas["ProjectStatusEnum"];
export type ProjectCategory = Schemas["ProjectCategoryEnum"];
export type ProjectVisibility = Schemas["ProjectVisibilityEnum"];
export type CoverTone = Schemas["ProjectCoverToneEnum"];
export type EntryKind = Schemas["ProjectEntryKindEnum"];
export type TestEnvironment = Schemas["TestEnvironmentEnum"];
export type TestLink = Schemas["TestLink"];
export type TestLinkInput = Schemas["TestLinkRequest"];
export type Screenshot = Schemas["Screenshot"];
export type Tester = Schemas["Tester"];
export type TesterInput = Schemas["TesterWriteRequest"];
export type ProjectTechnology = Schemas["ProjectTechnology"];
export type ProjectInput = Schemas["ProjectWriteRequest"];
export type ToggleResult = Schemas["Toggle"];

export type ProjectSort = "recent" | "stars" | "active";

export interface ProjectFilters {
    status?: ProjectStatus | "";
    mine?: boolean;
    starred?: boolean;
    member?: string;
    technology?: string;
    search?: string;
    sort?: ProjectSort;
    page?: number;
}

/** Nouvelle entrée du journal (texte, code, images comme une publication du fil). */
export interface EntryInput {
    kind: EntryKind;
    title: string;
    content: string;
    version_tag?: string;
    test_url?: string;
    code?: string;
    code_filename?: string;
    code_language?: string;
    hashtags?: string[];
    images?: File[];
}
