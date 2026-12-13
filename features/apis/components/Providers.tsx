"use client";

import { Building2, Search, Star, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { OrganizationLogo } from "@/features/organizations";
import { ProfileAvatar } from "@/features/profiles";
import { setFollowing } from "@/features/social/services/social-service";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { formatRating, plural } from "../constants";
import { listProviders, setProviderFollow } from "../services/apis-service";
import type { Provider } from "../types";
import { ApisShell, EmptyState, useLoginGuard } from "./shared";

/** Fournisseurs d'API : organisations et membres qui publient, avec abonnement. */
export function Providers() {
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [kind, setKind] = useState<"" | "organization" | "member">("");
    const [rows, setRows] = useState<Provider[] | null>(null);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setQuery(search), 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();
        listProviders(query, controller.signal)
            .then((r) => { setRows(r); setLoadedKey(query); })
            .catch((err) => { if (!isAbortError(err)) { setError(getErrorMessage(err)); setLoadedKey(query); } });
        return () => controller.abort();
    }, [query]);

    const shown = (rows ?? []).filter((r) => !kind || r.kind === kind);
    const replace = (next: Provider) => setRows((list) => list?.map((r) => (r.kind === next.kind && r.handle === next.handle ? next : r)) ?? null);

    return (
        <ApisShell active="providers">
            <header>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Fournisseurs d&apos;API</h1>
                <p className="mt-1 text-sm text-slate-600">Les organisations et les membres qui publient des API. Abonnez-vous pour suivre leurs nouveautés.</p>
            </header>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative max-w-md flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher un fournisseur"
                        placeholder="Rechercher un fournisseur…"
                        className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none" />
                </div>
                <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                    {([["", "Tous"], ["organization", "Organisations"], ["member", "Membres"]] as const).map(([id, label]) => (
                        <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}
                            className={`rounded-md px-3 py-1.5 ${kind === id ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"}`}>{label}</button>
                    ))}
                </div>
            </div>

            <section className="mt-6" aria-busy={loadedKey !== query}>
                {error ? <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
                    : rows && shown.length === 0 && loadedKey === query ? (
                        <EmptyState icon={<Building2 className="size-6" />} title="Aucun fournisseur">Les éditeurs d&apos;API publiques apparaissent ici.</EmptyState>
                    ) : (
                        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {shown.map((p) => <ProviderCard key={`${p.kind}-${p.handle}`} provider={p} onChange={replace} />)}
                        </ul>
                    )}
            </section>
        </ApisShell>
    );
}

function ProviderCard({ provider, onChange }: { provider: Provider; onChange: (next: Provider) => void }) {
    const requireLogin = useLoginGuard();
    const [pending, setPending] = useState(false);
    const org = provider.kind === "organization";

    const toggle = async () => {
        if (requireLogin()) return;
        const on = !provider.following;
        const previous = provider;
        onChange({ ...provider, following: on, followers_count: provider.followers_count + (on ? 1 : -1) });
        setPending(true);
        try {
            if (org) {
                const result = await setProviderFollow(provider.handle, on);
                onChange({ ...provider, ...result });
            } else {
                await setFollowing(provider.handle, on);
            }
        } catch {
            onChange(previous);
        } finally {
            setPending(false);
        }
    };

    return (
        <li className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
                {org ? <OrganizationLogo name={provider.name} src={provider.avatar} size="md" />
                    : <ProfileAvatar name={provider.name} src={provider.avatar} />}
                <div className="min-w-0 flex-1">
                    <Link href={provider.url} className="block truncate font-display font-semibold text-slate-900 hover:text-blue-700">{provider.name}</Link>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                        {org ? <Building2 className="size-3" aria-hidden="true" /> : <User className="size-3" aria-hidden="true" />}
                        {org ? "Organisation" : "Membre"} · @{provider.handle}
                    </p>
                </div>
                <button type="button" onClick={() => void toggle()} disabled={pending} aria-pressed={provider.following}
                    aria-label={`${provider.following ? "Ne plus suivre" : "Suivre"} ${provider.name}`}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${provider.following ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "bg-blue-700 text-white hover:bg-blue-800"}`}>
                    {provider.following ? "Abonné" : "Suivre"}
                </button>
            </div>
            {provider.tagline && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{provider.tagline}</p>}
            <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                <span className="font-semibold text-slate-800">{plural(provider.apis_count, "API", "API")}</span>
                <span>{plural(provider.followers_count, "abonné")}</span>
                <span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />{formatRating(provider.rating)}</span>
                <Link href={org ? `/explore?organization=${provider.handle}` : provider.url} className="ml-auto font-semibold text-blue-700 hover:underline">
                    {org ? "Voir ses API" : "Profil"}
                </Link>
            </div>
        </li>
    );
}
