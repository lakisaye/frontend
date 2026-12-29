import type { Schemas } from "@/lib/api/types";

export type Collective = Schemas["Collective"];
export type CollectiveSummary = Schemas["CollectiveSummary"];
export type CollectiveInput = Schemas["CollectiveWriteRequest"];
export type CollectiveCategory = Schemas["CollectiveCategoryEnum"];
export type JoinMode = Schemas["JoinModeEnum"];
export type CollectiveRole = Schemas["CollectiveRoleEnum"];
export type CollectiveUser = Schemas["CollectiveUser"];
export type CollectiveMember = Schemas["CollectiveMember"];
export type CollectiveContributor = Schemas["CollectiveContributor"];
export type CollectiveEvent = Schemas["CollectiveEvent"];
export type CollectiveRequest = Schemas["CollectiveRequest"];
export type CollectivePost = Schemas["CollectivePost"];
export type CollectivePostInput = Schemas["CollectivePostWriteRequest"];
export type CollectivePostKind = Schemas["CollectivePostKindEnum"];
export type CollectiveComment = Schemas["CollectiveComment"];
export type CollectiveResource = Schemas["CollectiveResource"];
export type CollectiveResourceInput = Pick<Schemas["CollectiveResourceRequest"], "kind" | "title" | "description" | "url">;
export type ResourceKind = Schemas["ResourceKindEnum"];
export type CoverTone = NonNullable<Collective["cover_tone"]>;
export type JoinResult = Schemas["CollectiveJoinResult"];

export type CollectiveScope = "all" | "mine" | "open" | "restricted";

export interface Paginated<T> {
    count: number;
    next?: string | null;
    previous?: string | null;
    results: T[];
}
