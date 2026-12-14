"use client";

import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Building2, Plus, Search } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { flattenPages } from "@/lib/api/query-pages";

import { ORGANIZATION_KINDS } from "../constants";
import { organizationsQuery } from "../queries";
import type { OrganizationKind } from "../types";
import { MyOrganizationsPanel } from "./MyOrganizationsPanel";
import { OrganizationCard } from "./OrganizationCard";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { SkeletonCard } from "@/components/shared/skeletons";

/** Annuaire des organisations (/organizations). */
export function OrganizationsDirectory() {
    const { status: sessionStatus } = useSession();
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [kind, setKind] = useState<OrganizationKind | "">("");

    // Recherche différée : on n'interroge pas l'API à chaque frappe.
    useEffect(() => {
        const timer = setTimeout(() => setQuery(search.trim()), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const list = useInfiniteQuery(organizationsQuery({ search: query, kind }));
    const items = flattenPages(list.data?.pages);
    const count = list.data?.pages[0]?.count ?? 0;
    const loading = list.isLoading;
    const error = list.error ? getErrorMessage(list.error) : null;

    const filtered = Boolean(query || kind);

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Organisations</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Entreprises, startups, communautés et écoles qui font vivre l&apos;écosystème tech.
                    </p>
                </div>
                {sessionStatus === "authenticated" && (
                    <Link href="/organizations/new"
                        className="inline-flex items-center gap-1.5 self-start rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 sm:self-auto">
                        <Plus className="size-3.5" aria-hidden="true" /> Créer une organisation
                    </Link>
                )}
            </header>

            {sessionStatus === "authenticated" && <div className="mt-6"><MyOrganizationsPanel /></div>}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="relative flex-1">
                    <span className="sr-only">Rechercher une organisation</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher par nom, identifiant ou accroche…"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
                </label>
                <label>
                    <span className="sr-only">Type d&apos;organisation</span>
                    <select value={kind} onChange={(e) => setKind(e.target.value as OrganizationKind | "")}
                        className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500">
                        <option value="">Tous les types</option>
                        {(Object.entries(ORGANIZATION_KINDS) as [OrganizationKind, { label: string }][]).map(([value, { label }]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </label>
            </div>

            <p className="mt-4 text-xs text-slate-500 tabular-nums" aria-live="polite">
                {!loading ? `${count} organisation${count > 1 ? "s" : ""}${filtered ? " trouvée" + (count > 1 ? "s" : "") : ""}` : " "}
            </p>

            {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading ? (
                <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                    {Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)}
                </div>
            ) : items.length === 0 && !error ? (
                <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                    <Building2 className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-slate-700">
                        {filtered ? "Aucune organisation ne correspond à votre recherche." : "Aucune organisation pour le moment."}
                    </p>
                    {!filtered && sessionStatus === "authenticated" && (
                        <Link href="/organizations/new" className="mt-2 inline-block text-xs font-semibold text-blue-700 hover:underline">
                            Créez la première →
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <Stagger className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((org) => <StaggerItem key={org.id} className="flex *:min-w-0 *:flex-1"><OrganizationCard organization={org} /></StaggerItem>)}
                    </Stagger>
                    {items.length < count && (
                        <div className="mt-6 text-center">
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
