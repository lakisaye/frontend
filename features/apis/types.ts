import type { Schemas } from "@/lib/api/types";

export type Api = Schemas["Api"];
export type ApiSummary = Schemas["ApiSummary"];
export type ApiInput = Schemas["ApiWriteRequest"];
export type ApiEvent = Schemas["ApiEvent"];
export type ApiCategory = Schemas["ApiCategoryEnum"];
export type ApiCategoryCount = Schemas["ApiCategory"];
export type ApiProtocol = Schemas["ApiProtocolEnum"];
export type ApiAuthMethod = Schemas["ApiAuthMethodEnum"];
export type ApiPricing = Schemas["ApiPricingEnum"];
export type ApiStatus = Schemas["ApiStatusEnum"];
export type ApiTone = Schemas["ApiToneEnum"];
export type ApiDataFormat = Schemas["ApiDataFormatEnum"];
export type HttpMethod = Schemas["HttpMethodEnum"];
export type ApiTopic = Schemas["ApiTopicEnum"];
export type ApiRelation = Schemas["ApiRelationEnum"];
export type Publisher = Schemas["Publisher"];
export type Endpoint = Schemas["Endpoint"];
export type EndpointInput = Schemas["EndpointRequest"];
export type EndpointParameter = Schemas["Parameter"];
export type Plan = Schemas["Plan"];
export type PlanInput = Schemas["PlanRequest"];
export type Version = Schemas["Version"];
export type VersionInput = Schemas["VersionRequest"];
export type Review = Schemas["Review"];
export type ReviewInput = Schemas["ReviewWriteRequest"];
export type Discussion = Schemas["Discussion"];
export type DiscussionInput = Schemas["DiscussionWriteRequest"];
export type Reply = Schemas["ReplyThread"];
export type Provider = Schemas["Provider"];
export type Collection = Schemas["Collection"];
export type CollectionDetail = Schemas["CollectionDetail"];
export type CollectionInput = Schemas["CollectionWriteRequest"];
export type MyApiStats = Schemas["MyApiStats"];
export type ProjectApi = Schemas["ProjectApi"];
export type ProjectApiList = Schemas["ProjectApiList"];
export type FavoriteResult = Schemas["FavoriteResult"];
export type ProviderFollowResult = Schemas["ProviderFollowResult"];

export type ApiSort = "recent" | "popular" | "rating" | "name";

export interface ApiFilters {
    search?: string;
    category?: ApiCategory | "";
    protocol?: ApiProtocol | "";
    pricing?: ApiPricing | "";
    auth_method?: ApiAuthMethod | "";
    status?: ApiStatus | "";
    technology?: string;
    organization?: string;
    owner?: string;
    favorites?: boolean;
    mine?: boolean;
    sort?: ApiSort;
    page?: number;
}

// --- Playground -------------------------------------------------------------------------
export type PlaygroundInput = Schemas["PlaygroundRequestRequest"];
export type PlaygroundResult = Schemas["PlaygroundResult"];
export type PlaygroundCall = Schemas["PlaygroundCall"];
export type PlaygroundStats = Schemas["PlaygroundStats"];
export type PlaygroundTarget = Schemas["PlaygroundTargetEnum"];
export type PlaygroundAuthType = Schemas["PlaygroundAuthTypeEnum"];
export type PlaygroundAuthLocation = Schemas["PlaygroundAuthLocationEnum"];
