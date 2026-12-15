"use client";

import { Building2, Search, Star, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { OrganizationLogo } from "@/features/organizations";
import { ProfileAvatar } from "@/features/profiles";
import { setFollowing } from "@/features/social/services/social-service";
import { getErrorMessage } from "@/lib/api/errors";
import { useOptimisticToggle } from "@/lib/hooks/use-optimistic-toggle";

import { formatRating, plural } from "../constants";
import { apiKeys, providersQuery } from "../queries";
import { updateCachedLists } from "@/lib/api/query-cache";
import { setProviderFollow } from "../services/apis-service";
import type { Provider } from "../types";
import { ApisShell, EmptyState, useLoginGuard } from "./shared";
import { PageHeaderCard } from "@/components/shared/Card";

/** Fournisseurs d'API : organisations et membres qui publient, avec abonnement. */
export function Providers() {
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [kind, setKind] = useState<"" | "organization" | "member">("");

    useEffect(() => {
        const timer = setTimeout(() => setQuery(search), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const queryClient = useQueryClient();
    const providers = useQuery(providersQuery(query));
    const rows = providers.data ?? null;
    const loadedKey = providers.isPlaceholderData || providers.isLoading ? null : query;
    const error = providers.error ? getErrorMessage(providers.error) : null;

    const shown = (rows ?? []).filter((r) => !kind || r.kind === kind);
    const replace = (next: Provider) => updateCachedLists<Provider[]>(queryClient, apiKeys.providerLists(),
        (list) => list.map((r) => (r.kind === next.kind && r.handle === next.handle ? next : r)));

    return (
        <ApisShell active="providers">
            <PageHeaderCard title="Fournisseurs d'API"
                description="Les organisations et les membres qui publient des API. Abonnez-vous pour suivre leurs nouveautés.">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative max-w-md flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher un fournisseur"
                        placeholder="Rechercher un fournisseur…"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-blue-600 focus:bg-white focus:outline-none" />
                </div>
                <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
                    {([["", "Tous"], ["organization", "Organisations"], ["member", "Membres"]] as const).map(([id, label]) => (
                        <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}
                            className={`rounded-md px-3 py-1.5 ${kind === id ? "bg-white font-semibold text-slate-900 shadow-xs" : "text-slate-600"}`}>{label}</button>
                    ))}
                </div>
            </div>
            </PageHeaderCard>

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
    const org = provider.kind === "organization";
    const commit = useOptimisticToggle({
        // Organisation : le serveur renvoie l'état à jour ; membre : on garde l'état optimiste.
        send: async (on: boolean) => (org ? setProviderFollow(provider.handle, on) : (await setFollowing(provider.handle, on), null)),
        onResult: (result) => { if (result) onChange({ ...provider, ...result }); },
        onError: (previous: Provider) => onChange(previous),
    });

    const toggle = () => {
        if (requireLogin()) return;
        const on = !provider.following;
        onChange({ ...provider, following: on, followers_count: provider.followers_count + (on ? 1 : -1) });
        void commit(on, provider);
    };

    return (
        <li className="flex flex-col surface surface-hover p-5">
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
                <button type="button" onClick={toggle} aria-pressed={provider.following}
                    aria-label={`${provider.following ? "Ne plus suivre" : "Suivre"} ${provider.name}`}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-[color,background-color,transform] active:scale-95 ${provider.following ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "bg-blue-700 text-white hover:bg-blue-800"}`}>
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
