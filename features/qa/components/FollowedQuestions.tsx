"use client";

import { type InfiniteData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { HelpCircle } from "lucide-react";

import { Skeleton } from "@/components/shared/skeletons";
import { getErrorMessage } from "@/lib/api/errors";
import { updateCachedLists } from "@/lib/api/query-cache";
import { editPages, flattenPages, type NumberedPage } from "@/lib/api/query-pages";

import { qaKeys, questionsQuery } from "../queries";
import type { QuestionSummary } from "../types";
import { QuestionCard } from "./QuestionCard";

/** Mes activités › Questions suivies : les questions publiques que je suis. */
export function FollowedQuestions() {
    const queryClient = useQueryClient();
    const list = useInfiniteQuery(questionsQuery({ tab: "following" }));
    const items = flattenPages(list.data?.pages);
    const count = list.data?.pages[0]?.count ?? 0;
    const error = list.error ? getErrorMessage(list.error) : null;
    const replace = (question: QuestionSummary) => updateCachedLists<InfiniteData<NumberedPage<QuestionSummary>>>(queryClient,
        qaKeys.lists(), editPages((questions: QuestionSummary[]) => questions.map((q) => (q.id === question.id ? question : q))));

    if (list.isLoading) {
        return <div className="space-y-4" aria-busy="true">{[0, 1].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}</div>;
    }
    return (
        <div className="space-y-4">
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            {items.length === 0 ? (
                <div className="surface p-8 text-center">
                    <HelpCircle className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-3 font-display text-sm font-semibold text-slate-900">Vous ne suivez aucune question</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Suivez une question depuis les <Link href="/community?space=questions" className="font-semibold text-blue-700 hover:underline">Questions & Réponses</Link> pour être prévenu des nouvelles réponses.
                    </p>
                </div>
            ) : (
                <>
                    <p className="px-1 text-xs text-slate-500 tabular-nums">{count} question{count > 1 ? "s" : ""} suivie{count > 1 ? "s" : ""}</p>
                    {items.map((question) => <QuestionCard key={question.id} question={question} canVote onChange={replace} />)}
                    {items.length < count && (
                        <div className="text-center">
                            <button type="button" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                {list.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
