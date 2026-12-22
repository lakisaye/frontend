"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Shield, X } from "lucide-react";
import Link from "next/link";

import { Skeleton } from "@/components/shared/skeletons";
import { ROLES } from "@/features/collectives/constants";
import { collectiveMembersQuery } from "@/features/collectives/queries";
import type { CollectiveMember } from "@/features/collectives/types";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

/** Membres du collectif, l'équipe d'abord : colonne de droite sur grand écran, plein écran ailleurs. */
export function ChannelMembers({ slug, onClose }: { slug: string; onClose: () => void }) {
    const query = useInfiniteQuery(collectiveMembersQuery(slug));
    const members = flattenPages(query.data?.pages);
    const total = query.data?.pages[0]?.count;
    const section = (title: string, items: CollectiveMember[]) => items.length > 0 && (
        <section aria-label={title}>
            <h3 className="px-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{title}</h3>
            <ul className="mt-1 space-y-0.5">
                {items.map(({ id, user, role }) => (
                    <li key={id}>
                        <Link href={`/profile/${user.username}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100">
                            <ProfileAvatar name={user.display_name} src={user.avatar} size="sm" />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-slate-900">{user.display_name}</span>
                                <span className="block truncate text-[11px] text-slate-500">{role && role !== "member" ? ROLES[role].label : `@${user.username}`}</span>
                            </span>
                            {role && role !== "member" && <Shield className="size-3.5 shrink-0 text-blue-700" aria-hidden="true" />}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
    return (
        <aside aria-label="Membres du collectif" className="flex h-full shrink-0 flex-col border-l border-slate-200 bg-slate-50 max-xl:absolute max-xl:inset-0 max-xl:z-20 xl:w-60">
            <div className="flex min-h-14 items-center justify-between border-b border-slate-200 px-4">
                <h2 className="font-display text-sm font-bold text-slate-900">Membres{total !== undefined && ` (${total})`}</h2>
                <button type="button" onClick={onClose} aria-label="Fermer la liste des membres" className="touch-target rounded p-1 text-slate-500 hover:bg-slate-200/70"><X className="size-4" aria-hidden="true" /></button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
                {query.isPending ? <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-11 rounded-lg" />)}</div>
                    : query.isError && members.length === 0 ? <p role="alert" className="px-2 py-6 text-center text-xs text-slate-600">{getErrorMessage(query.error)}</p> : (
                        <>
                            {section("Équipe", members.filter((member) => member.role !== "member"))}
                            {section("Membres", members.filter((member) => member.role === "member"))}
                            {query.hasNextPage && (
                                <button type="button" onClick={() => void query.fetchNextPage()} disabled={query.isFetchingNextPage}
                                    className="w-full rounded-lg py-2 text-xs font-semibold text-blue-700 hover:bg-slate-100">Afficher plus</button>
                            )}
                        </>
                    )}
            </div>
        </aside>
    );
}
