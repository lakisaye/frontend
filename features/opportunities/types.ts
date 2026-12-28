import type { Schemas } from "@/lib/api/types";

export type Job = Schemas["Job"];
export type JobSummary = Schemas["JobSummary"];
export type JobInput = Schemas["JobWriteRequest"];
export type JobOrganization = Schemas["JobOrganization"];
export type PublishableOrganization = Schemas["PublishableOrganization"];
export type ContractType = Schemas["ContractTypeEnum"];
export type WorkMode = Schemas["WorkModeEnum"];
export type WorkingTime = Schemas["WorkingTimeEnum"];
export type JobDomain = Schemas["JobDomainEnum"];
export type ExperienceLevel = Schemas["JobExperienceLevelEnum"];
export type Currency = Schemas["CurrencyEnum"];
export type SalaryPeriod = Schemas["SalaryPeriodEnum"];
export type JobStatus = Schemas["JobStatusEnum"];

export type JobSort = "recent" | "relevance";

export interface JobFilters {
    search?: string;
    contract_type?: ContractType | "";
    domain?: JobDomain | "";
    work_mode?: WorkMode | "";
    working_time?: WorkingTime | "";
    experience_level?: ExperienceLevel | "";
    location?: string;
    skill?: string;
    technology?: string;
    organization?: string;
    mine?: boolean;
    saved?: boolean;
    sort?: JobSort;
    page?: number;
}

// --- Phase 2 : CV et candidatures ---
export type StoredCv = Schemas["StoredCv"];
export type MyApplication = Schemas["MyApplication"];
export type ReceivedApplication = Schemas["ReceivedApplication"];
export type ApplicationStage = Schemas["ApplicationStageEnum"];
export type InterviewKind = Schemas["InterviewKindEnum"];
export type Interview = Schemas["Interview"];
export type InterviewInput = Schemas["InterviewWriteRequest"];
export type Candidate = Schemas["Candidate"];

export interface ApplicationFilters {
    job?: string;
    stage?: ApplicationStage | "";
    search?: string;
}

/** Envoi d'une candidature : un CV enregistré (`cvId`) ou un nouveau fichier (`cvFile`). */
export interface ApplyInput {
    cvId?: string;
    cvFile?: File | null;
    saveCv?: boolean;
    coverLetter: string;
    portfolioUrl: string;
    answers: string[];
    attachments: File[];
    /** `updated_at` de l'offre lue. */
    version: string;
}
