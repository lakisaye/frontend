import type { Schemas } from "@/lib/api/types";

export type Post = Schemas["Post"];
export type PostKind = Schemas["PostKindEnum"];
export type PostAuthor = Schemas["Author"];
export type PostImage = Schemas["PostImage"];
export type PostComment = Schemas["Comment"];
export type PostCommentReply = Schemas["CommentReply"];
export type CommentReaction = Schemas["Reaction"];
export type HashtagTrend = Schemas["HashtagTrend"];
export type PostWrite = Schemas["PostWriteRequest"];

export interface CursorPage<T> {
    next?: string | null;
    previous?: string | null;
    results: T[];
}

export interface FeedFilters {
    kind?: PostKind | "";
    tag?: string;
    author?: string;
    saved?: boolean;
    search?: string;
    /** Fil « Abonnements » : publications des membres que je suis. */
    following?: boolean;
}

export interface NewPost extends PostWrite {
    images?: File[];
    alts?: string[];
}
