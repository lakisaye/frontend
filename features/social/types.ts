import type { Schemas } from "@/lib/api/types";

export type Member = Schemas["Member"];
export type SocialStats = Schemas["SocialStats"];
export type MemberPage = Schemas["PaginatedMemberList"];

export interface DirectoryFilters {
    search?: string;
    skill?: string;
    location?: string;
    available?: boolean;
}
