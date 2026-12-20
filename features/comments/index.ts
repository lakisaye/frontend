"use client";

import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { JSONContent } from "@tiptap/core";

import type { CommentAuthor, CommentItem, CommentReply } from "@/components/templates/comment-box";
import { useSession } from "@/features/auth/components/SessionProvider";
import { profileQuery } from "@/features/profiles/queries";

/**
 * Passerelle entre les commentaires de l'API et le composant Comment Box.
 * L'identifiant d'un auteur est son pseudo : les mentions (`@pseudo`) et les
 * notifications du serveur s'appuient dessus.
 */

export interface ApiCommentAuthor {
    username: string;
    display_name: string;
    avatar?: string | null;
    headline?: string;
}

export interface ApiReaction {
    emoji: string;
    count: number;
    reacted: boolean;
}

export interface ApiCommentReply {
    id: string;
    author: ApiCommentAuthor;
    content_json: unknown;
    created_at: string;
    reactions: ApiReaction[];
    can_delete: boolean;
}

export interface ApiComment extends ApiCommentReply {
    replies: readonly ApiCommentReply[];
}

export function toCommentAuthor(author: ApiCommentAuthor): CommentAuthor {
    return {
        id: author.username,
        name: author.display_name || author.username,
        avatar: author.avatar ?? undefined,
        description: author.headline || `@${author.username}`,
    };
}

/** Badge éventuel d'un auteur (ex. « Équipe » pour les gestionnaires d'une API). */
export type BadgeOf = (comment: ApiCommentReply) => string | undefined;

export function toCommentReply(comment: ApiCommentReply, badgeOf?: BadgeOf): CommentReply {
    return {
        id: comment.id,
        author: { ...toCommentAuthor(comment.author), badge: badgeOf?.(comment) },
        content: comment.content_json as JSONContent,
        createdAt: comment.created_at,
        reactions: comment.reactions,
        canDelete: comment.can_delete,
    };
}

export function toCommentItem(comment: ApiComment, badgeOf?: BadgeOf): CommentItem {
    return { ...toCommentReply(comment, badgeOf), replies: comment.replies.map((r) => toCommentReply(r, badgeOf)) };
}

/** Le membre connecté vu par Comment Box (null si personne n'est connecté). */
export function useCommentAuthor(): CommentAuthor | null {
    const { user } = useSession();
    // Mon profil est souvent déjà en cache (menu du compte) : la photo s'affiche sans requête de plus.
    const { data: profile } = useQuery({ ...profileQuery(), enabled: Boolean(user), staleTime: 5 * 60_000 });
    if (!user) return null;
    return {
        id: user.username,
        name: user.display || user.username,
        avatar: profile?.avatar ?? undefined,
        description: `@${user.username}`,
    };
}

/** Nombre de messages d'un fil (commentaires + réponses). */
export function countThread(comments: readonly ApiComment[]): number {
    return comments.reduce((sum, comment) => sum + 1 + comment.replies.length, 0);
}

/**
 * Suit les messages d'un fil Comment Box pour tenir un compteur à jour : supprimer un
 * commentaire racine retire aussi ses réponses. `removed(id)` renvoie le nombre retiré.
 */
export function useThreadCount(comments: readonly ApiComment[] | undefined) {
    const parentOf = useRef(new Map<string, string>()); // réponse → commentaire racine

    useEffect(() => {
        parentOf.current = new Map((comments ?? []).flatMap((c) => c.replies.map((r) => [r.id, c.id] as const)));
    }, [comments]);

    return useMemo(() => ({
        added(saved: { id: string; parent?: string | null }) {
            if (saved.parent) parentOf.current.set(saved.id, saved.parent);
        },
        removed(id: string): number {
            const parents = parentOf.current;
            if (parents.delete(id)) return 1;
            let count = 1;
            for (const [reply, root] of parents) {
                if (root === id) {
                    parents.delete(reply);
                    count += 1;
                }
            }
            return count;
        },
    }), []);
}
