"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api/errors";

import { eventText } from "../history";
import { organizationHistoryQuery } from "../queries";

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });

/** Qui a changé quoi, et quand (gestionnaires uniquement). */
export function OrganizationHistory({ slug }: { slug: string }) {
    const history = useInfiniteQuery(organizationHistoryQuery(slug));
    const events = history.data?.pages.flatMap((page) => page.results) ?? [];
    return (
        <section aria-labelledby="history-title" className="surface p-5">
            <h2 id="history-title" className="font-display text-base font-semibold text-slate-900">Historique</h2>
            <p className="mt-0.5 text-xs text-slate-500">Visible des propriétaires et administrateurs. Il ne se modifie pas.</p>
            {history.isPending ? (
                <Skeleton className="mt-3 h-12" />
            ) : history.isError ? (
                <p role="alert" className="mt-3 text-xs text-red-600">{getErrorMessage(history.error)}</p>
            ) : events.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Rien à signaler pour l&apos;instant.</p>
            ) : (
                <ol className="mt-3 divide-y divide-slate-100">
                    {events.map((event) => (
                        <li key={event.id} className="py-2.5 text-sm text-slate-800">
                            {eventText(event)}
                            <time dateTime={event.created_at} className="block text-xs text-slate-500">{when.format(new Date(event.created_at))}</time>
                        </li>
                    ))}
                </ol>
            )}
            {history.hasNextPage && (
                <button type="button" disabled={history.isFetchingNextPage} onClick={() => void history.fetchNextPage()}
                    className="mt-3 text-xs font-semibold text-blue-700 hover:underline disabled:opacity-50">
                    Afficher plus
                </button>
            )}
        </section>
    );
}
