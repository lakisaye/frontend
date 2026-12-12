"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Plus, Search } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { ORGANIZATION_KINDS } from "../constants";
import { listOrganizations } from "../services/organizations-service";
import type { OrganizationKind, OrganizationSummary } from "../types";
import { MyOrganizationsPanel } from "./MyOrganizationsPanel";
import { OrganizationCard } from "./OrganizationCard";

/** Annuaire des organisations (/organizations). */
export function OrganizationsDirectory() {
    const { status: sessionStatus } = useSession();
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [kind, setKind] = useState<OrganizationKind | "">("");
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<OrganizationSummary[]>([]);
    const [count, setCount] = useState(0);
    // Clé de la dernière réponse reçue : « en chargement » tant qu'elle diffère des filtres courants.
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const key = JSON.stringify([query, kind, page]);
    const loading = loadedKey !== key;

    // Recherche différée : on n'interroge pas l'API à chaque frappe.
    useEffect(() => {
        const timer = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();
        const requestKey = JSON.stringify([query, kind, page]);
        listOrganizations({ search: query, kind, page }, controller.signal)
            .then((data) => {
                setItems((previous) => (page === 1 ? data.results : [...previous, ...data.results]));
                setCount(data.count);
                setError(null);
                setLoadedKey(requestKey);
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedKey(requestKey);
            });
        return () => controller.abort();
    }, [query, kind, page]);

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
                    <select value={kind} onChange={(e) => { setKind(e.target.value as OrganizationKind | ""); setPage(1); }}
                        className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500">
                        <option value="">Tous les types</option>
                        {(Object.entries(ORGANIZATION_KINDS) as [OrganizationKind, { label: string }][]).map(([value, { label }]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </label>
            </div>

            <p className="mt-4 text-xs text-slate-500 tabular-nums" aria-live="polite">
                {!loading || page > 1 ? `${count} organisation${count > 1 ? "s" : ""}${filtered ? " trouvée" + (count > 1 ? "s" : "") : ""}` : " "}
            </p>

            {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading && page === 1 ? (
                <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                    {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-slate-100" />)}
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
                    <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((org) => <OrganizationCard key={org.id} organization={org} />)}
                    </div>
                    {items.length < count && (
                        <div className="mt-6 text-center">
                            <button type="button" disabled={loading} onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                {loading ? "Chargement…" : "Afficher plus"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
