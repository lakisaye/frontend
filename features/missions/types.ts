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
export type ParticipationMode = Schemas["ParticipationModeEnum"];
export type ParticipationFormat = Schemas["ParticipationFormatEnum"];
export type Prize = Schemas["Prize"];
export type MissionResult = Schemas["Result"];
export type Team = Schemas["Team"];
export type TeamMember = Schemas["TeamMember"];
export type TeamInvitation = Schemas["TeamInvitation"];
export type MyInvitations = Schemas["MyInvitations"];
export type Participant = Schemas["Participant"];
export type Submission = Schemas["Submission"];
export type SubmissionStatus = Schemas["SubmissionStatusEnum"];

export type MissionSort = "recent" | "deadline" | "relevance";

export interface MissionFilters {
    search?: string;
    category?: MissionCategory | "";
    domain?: Schemas["JobDomainEnum"] | "";
    mode?: ParticipationMode | "";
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
    participating?: boolean;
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

export interface SubmissionInput {
    title: string;
    description: string;
    repository_url: string;
    demo_url: string;
    design_url: string;
    files: File[];
    remove_files?: string[];
}

export interface TeamInput {
    name: string;
    description?: string;
    open_to_join?: boolean;
}
