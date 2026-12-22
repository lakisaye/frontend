"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

import { Skeleton } from "@/components/shared/skeletons";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { membersQuery } from "@/features/social/queries";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { startConversation } from "../services/messaging-service";

/** Attend une courte pause dans la frappe avant de chercher. */
export function useSettled(value: string, delay = 300) {
    const [settled, setSettled] = useState(value);
    useEffect(() => {
        const timer = window.setTimeout(() => setSettled(value), delay);
        return () => window.clearTimeout(timer);
    }, [value, delay]);
    return settled;
}

/** Choisir un membre à qui écrire. */
export function NewConversationDialog({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
    const { user } = useSession();
    const [search, setSearch] = useState("");
    const [opening, setOpening] = useState<string | null>(null);
    const query = useInfiniteQuery({ ...membersQuery({ search: useSettled(search) }), placeholderData: keepPreviousData });
    const members = flattenPages(query.data?.pages).filter((member) => member.username !== user?.username);

    const start = async (username: string) => {
        setOpening(username);
        try {
            onOpen((await startConversation(username)).id);
        } catch (error) {
            toast.add({ title: "Conversation impossible", description: getErrorMessage(error), type: "error" });
            setOpening(null);
        }
    };

    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nouveau message</DialogTitle>
                    <DialogDescription>Choisissez le membre à qui écrire.</DialogDescription>
                </DialogHeader>
                <input type="search" autoFocus value={search} onChange={(e) => setSearch(e.target.value)} maxLength={80}
                    placeholder="Nom, @pseudo ou métier" aria-label="Rechercher un membre"
                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none" />
                <div className="h-72 overflow-y-auto">
                    {query.isPending ? (
                        <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-13 rounded-xl" />)}</div>
                    ) : query.isError ? (
                        <p role="alert" className="py-10 text-center text-sm text-slate-600">{getErrorMessage(query.error)}</p>
                    ) : members.length === 0 ? (
                        <p className="py-10 text-center text-sm text-slate-500">Aucun membre trouvé.</p>
                    ) : (
                        <ul className="space-y-1">
                            {members.map((member) => (
                                <li key={member.id}>
                                    <button type="button" onClick={() => void start(member.username)} disabled={opening !== null}
                                        className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:opacity-60">
                                        <ProfileAvatar name={member.display_name} src={member.avatar} size="sm" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold text-slate-900">{member.display_name}</span>
                                            <span className="block truncate text-xs text-slate-500">{member.headline || `@${member.username}`}</span>
                                        </span>
                                        <span className="shrink-0 text-xs font-semibold text-blue-700">{opening === member.username ? "Ouverture…" : "Écrire"}</span>
                                    </button>
                                </li>
                            ))}
                            {query.hasNextPage && (
                                <li><button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
                                    className="w-full rounded-lg py-2 text-xs font-semibold text-blue-700 hover:bg-slate-50">Afficher plus</button></li>
                            )}
                        </ul>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
