"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Building2 } from "lucide-react";

import { organizationsQuery } from "../queries";
import { FollowButton } from "./FollowButton";
import { OrganizationLogo } from "./OrganizationLogo";

/** Organisations que je suis (Mes activités › Favoris). */
export function FollowedOrganizations() {
    const query = useInfiniteQuery(organizationsQuery({ followed: true }));
    const items = query.data?.pages.flatMap((p) => p.results) ?? [];
    const count = query.data?.pages[0]?.count ?? 0;

    return (
        <section>
            <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Building2 className="size-4 text-blue-700" aria-hidden="true" />
                <span>Organisations suivies ({count})</span>
            </h2>
            {query.isLoading ? <div className="mt-3 h-20 skeleton rounded-xl" aria-busy="true" /> : items.length === 0 ? (
                <p className="surface mt-3 p-5 text-sm text-slate-600">
                    Suivez une organisation depuis sa page ou depuis l&apos;
                    <Link href="/organizations" className="font-semibold text-blue-700 hover:underline">annuaire</Link>{" "}
                    pour être prévenu de ses nouvelles offres.
                </p>
            ) : (
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((org) => (
                        <div key={org.id} className="surface flex items-center justify-between gap-3 p-4">
                            <Link href={`/organizations/${org.slug}`} className="flex min-w-0 items-center gap-3">
                                <OrganizationLogo name={org.name} src={org.logo} size="md" />
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-slate-900 hover:text-blue-700">{org.name}</p>
                                    <p className="truncate text-[11px] text-slate-500">
                                        {org.open_jobs_count > 0
                                            ? `${org.open_jobs_count} offre${org.open_jobs_count > 1 ? "s" : ""} ouverte${org.open_jobs_count > 1 ? "s" : ""}`
                                            : org.kind_label}
                                    </p>
                                </div>
                            </Link>
                            <FollowButton organization={org} compact />
                        </div>
                    ))}
                </div>
            )}
            {query.hasNextPage && (
                <div className="mt-3 text-center">
                    <button type="button" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                        {query.isFetchingNextPage ? "Chargement…" : "Afficher plus"}
                    </button>
                </div>
            )}
        </section>
    );
}
