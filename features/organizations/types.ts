import type { Schemas } from "@/lib/api/types";

export type Organization = Schemas["Organization"];
export type OrganizationSummary = Schemas["OrganizationSummary"];
export type OrganizationInput = Schemas["OrganizationWriteRequest"];
export type OrganizationKind = Schemas["OrganizationKindEnum"];
export type OrganizationSize = Schemas["OrganizationSizeEnum"];
export type Viewer = Schemas["Viewer"];
export type Membership = Schemas["Membership"];
export type MyMembership = Schemas["MyMembership"];
export type MemberRole = Schemas["MemberRoleEnum"];
export type MemberUser = Schemas["MemberUser"];
export type MembershipRequest = Schemas["MembershipRequest"];
export type OrganizationEvent = Schemas["OrganizationEvent"];
export type InviteInput = Schemas["InviteRequest"];

export interface OrganizationFilters {
    search?: string;
    kind?: OrganizationKind | "";
    member?: string;
    followed?: boolean;
    hiring?: boolean;
    page?: number;
}
