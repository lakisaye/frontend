import type { Schemas } from "@/lib/api/types";

export type Question = Schemas["Question"];
export type QuestionSummary = Schemas["QuestionSummary"];
export type QuestionInput = Schemas["QuestionWriteRequest"];
export type QuestionKind = Schemas["QuestionKindEnum"];
export type Answer = Schemas["Answer"];
export type AnswerInput = Schemas["AnswerWriteRequest"];
export type Collaborator = Schemas["Collaborator"];
export type QaStats = Schemas["QaStats"];
export type VoteResult = Schemas["VoteResult"];

export type QaTab = "all" | "unanswered" | "resolved" | "popular" | "following";
export type VoteValue = -1 | 0 | 1;

export interface QaFilters {
    collective?: string;
    tab?: QaTab;
    kind?: QuestionKind | "";
    technology?: string;
    search?: string;
    page?: number;
}

export type QaUser = Schemas["QaUser"];
export type EcosystemItem = Schemas["EcosystemItem"];
export type EcosystemInput = Schemas["EcosystemItemWriteRequest"];
export type EcosystemKind = Schemas["EcosystemKindEnum"];
export type EcosystemLevel = Schemas["EcosystemLevelEnum"];
export type MemberQa = Schemas["MemberQa"];
