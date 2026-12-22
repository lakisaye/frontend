import type { Schemas } from "@/lib/api/types";

export type TargetType = Schemas["ModerationTargetEnum"];
export type ReportReason = Schemas["ReportReasonEnum"];
export type ReportInput = Schemas["ReportWriteRequest"];
export type ReportResult = Schemas["ReportResult"];
export type MyReport = Schemas["MyReport"];
export type MyDecision = Schemas["MyDecision"];
export type ModerationCase = Schemas["Case"];
export type ModerationCaseDetail = Schemas["CaseDetail"];
export type ModerationSummary = Schemas["ModerationSummary"];
export type Decision = Schemas["ModerationDecisionEnum"];
export type DecideInput = Schemas["DecideRequest"];
export type RestrictedMember = Schemas["RestrictedMember"];
export type Queue = "open" | "appeals" | "closed";

/** Contenu à signaler. `author` est absent quand une organisation publie : on ne bloque que des personnes. */
export interface ReportTarget {
    type: TargetType;
    id: string;
    author?: { username: string; display_name: string } | null;
}
