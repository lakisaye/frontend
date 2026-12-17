import type { Schemas } from "@/lib/api/types";

export type Mission = Schemas["Mission"];
export type MissionSummary = Schemas["MissionSummary"];
export type MissionInput = Schemas["MissionWriteRequest"];
export type MissionPublisher = Schemas["MissionPublisher"];
export type MissionCategory = Schemas["MissionCategoryEnum"];
export type CompensationModel = Schemas["CompensationModelEnum"];
export type MissionStatus = Schemas["MissionStatusEnum"];
export type Milestone = Schemas["Milestone"];
export type Proposal = Schemas["Proposal"];
export type ProposalInput = Schemas["ProposalWriteRequest"];
export type ProposalStatus = Schemas["ProposalStatusEnum"];
export type Delivery = Schemas["Delivery"];
export type DeliveryDecision = Schemas["DeliveryDecisionEnum"];
export type MissionEvent = Schemas["MissionEvent"];
export type MissionQuestion = Schemas["MissionQuestion"];

export type MissionSort = "recent" | "deadline" | "relevance";

export interface MissionFilters {
    search?: string;
    category?: MissionCategory | "";
    domain?: Schemas["JobDomainEnum"] | "";
    work_mode?: Schemas["WorkModeEnum"] | "";
    compensation_model?: CompensationModel | "";
    experience_level?: Schemas["JobExperienceLevelEnum"] | "";
    location?: string;
    skill?: string;
    technology?: string;
    organization?: string;
    publisher?: string;
    mine?: boolean;
    saved?: boolean;
    assigned?: boolean;
    sort?: MissionSort;
    page?: number;
}

export interface DeliveryInput {
    message: string;
    repository_url: string;
    demo_url: string;
    design_url: string;
    files: File[];
}
