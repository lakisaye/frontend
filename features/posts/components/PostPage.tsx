"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getErrorMessage } from "@/lib/api/errors";
import { loadStatus } from "@/lib/api/query-status";

import { postKeys, postQuery } from "../queries";
import type { Post } from "../types";
import { PostCard } from "./PostCard";
import { SkeletonPost } from "@/components/shared/skeletons";

/** Page d'une publication (/posts/[id]) : lien partageable, commentaires ouverts. */
export function PostPage({ id }: { id: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const query = useQuery(postQuery(id));
    const post = query.data ?? null;
    const status = loadStatus(query, [404, 400]);
    const error = query.error ? getErrorMessage(query.error) : null;
    const setPost = (next: Post) => queryClient.setQueryData(postKeys.detail(id), next);

    return (
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
            <Link href="/home" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Fil d&apos;actualité
            </Link>
            <div className="mt-4">
                {status === "loading" && <SkeletonPost />}
                {status === "not-found" && (
                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                        <h1 className="font-display text-lg font-bold text-slate-900">Publication introuvable</h1>
                        <p className="mt-1 text-sm text-slate-500">Elle a peut-être été supprimée par son auteur.</p>
                    </div>
                )}
                {status === "error" && <p role="alert" className="text-sm text-red-700">{error}</p>}
                {status === "ready" && post && (
                    <PostCard post={post} defaultCommentsOpen onChange={setPost} onDelete={() => router.replace("/home")} />
                )}
            </div>
        </div>
    );
}
