"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { Modal } from "@/components/forms/Modal";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";
import { Skeleton } from "@/components/shared/skeletons";

import { followListQuery } from "../queries";
import { MemberRow } from "./MemberRow";

export type FollowListKind = "followers" | "following";

/** Liste des abonnés ou des abonnements d'un membre (publique). */
export function FollowListDialog({ username, kind, onClose, onFollowChange }: {
    username: string;
    kind: FollowListKind | null;
    onClose: () => void;
    onFollowChange?: () => void;
}) {
    const list = useInfiniteQuery({ ...followListQuery(username, kind ?? "followers"), enabled: kind !== null });
    const items = flattenPages(list.data?.pages);
    const count = list.data?.pages[0]?.count ?? 0;
    const error = list.error ? getErrorMessage(list.error) : null;

    const title = kind === "followers" ? "Abonnés" : "Abonnements";
    return (
        <Modal open={kind !== null} title={title} description={`@${username}`} onClose={onClose}>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {list.isLoading || (kind !== null && list.isPending && !list.isError) ? (
                <Skeleton className="h-32" />
            ) : items.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                    {kind === "followers" ? "Personne ne suit ce membre pour le moment." : "Ce membre ne suit encore personne."}
                </p>
            ) : (
                <>
                    <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto pr-1">
                        {items.map((member) => <MemberRow key={member.id} member={member} onFollowChange={onFollowChange} />)}
                    </ul>
                    {items.length < count && (
                        <button type="button" disabled={list.isFetchingNextPage} onClick={() => void list.fetchNextPage()}
                            className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                            {list.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                        </button>
                    )}
                </>
            )}
        </Modal>
    );
}
