"use client";

import type { ReactNode } from "react";
import { useInfiniteQuery, type UseInfiniteQueryOptions, type InfiniteData } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";
import type { Paginated } from "@/lib/api/types";

/** Liste paginée avec ses états : chargement, erreur, vide, « Afficher plus ». */
export function PagedList<T extends { id: string }, K extends readonly unknown[]>({ query, empty, render, label }: {
    query: UseInfiniteQueryOptions<Paginated<T>, Error, InfiniteData<Paginated<T>>, K, number>;
    empty: ReactNode;
    render: (item: T) => ReactNode;
    label: string;
}) {
    const list = useInfiniteQuery(query);
    if (list.isPending) return <div className="h-16 skeleton rounded-xl" aria-busy="true" />;
    if (list.isError) return <p role="alert" className="text-sm text-red-700">{getErrorMessage(list.error)}</p>;
    const items = flattenPages(list.data.pages);
    if (items.length === 0) return <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">{empty}</p>;
    return (
        <>
            <ul aria-label={label} className="divide-y divide-slate-100 rounded-xl border border-slate-200">{items.map(render)}</ul>
            {list.hasNextPage && (
                <button type="button" onClick={() => void list.fetchNextPage()} disabled={list.isFetchingNextPage}
                    className="mt-3 w-full rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                    Afficher plus
                </button>
            )}
        </>
    );
}
