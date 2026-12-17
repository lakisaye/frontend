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
