"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { getPost } from "../services/posts-service";
import type { Post } from "../types";
import { PostCard } from "./PostCard";

/** Page d'une publication (/posts/[id]) : lien partageable, commentaires ouverts. */
export function PostPage({ id }: { id: string }) {
    const router = useRouter();
    const [post, setPost] = useState<Post | null>(null);
    const [status, setStatus] = useState<"loading" | "ready" | "not-found" | "error">("loading");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        getPost(id, controller.signal)
            .then((data) => { setPost(data); setStatus("ready"); })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                if (isApiError(err) && (err.status === 404 || err.status === 400)) setStatus("not-found");
                else { setError(getErrorMessage(err)); setStatus("error"); }
            });
        return () => controller.abort();
    }, [id]);

    return (
        <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
            <Link href="/home" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
                <ArrowLeft className="size-3.5" aria-hidden="true" /> Fil d&apos;actualité
            </Link>
            <div className="mt-4">
                {status === "loading" && <div className="h-56 animate-pulse rounded-xl bg-slate-100" aria-label="Chargement de la publication" />}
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
