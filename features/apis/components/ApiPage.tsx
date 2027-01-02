"use client";

import {
    ArrowLeft, BookOpen, Check, Copy, FlaskConical, FolderGit2, GitBranch, Globe, Heart, LayoutGrid, Lock, MessageSquare, Pencil,
    Share2, Star, Tag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getErrorMessage } from "@/lib/api/errors";
import { useShare } from "@/lib/hooks/use-share";
import { excerpt } from "@/lib/seo/text";
import { loadStatus } from "@/lib/api/query-status";

import { canEdit, formatRating, plural, pricingClass, statusMeta } from "../constants";
import { apiKeys, apiQuery } from "../queries";
import type { Api } from "../types";
import { SafetyMenu } from "@/features/moderation";
import { CommunityPreview } from "./ApiOverview";
import { CollectionButton, CollectionPicker } from "./CollectionPicker";
import { FavoriteButton } from "./FavoriteButton";
import { Skeleton } from "@/components/shared/skeletons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiMonogram, ApisShell, EmptyState, useLoginGuard } from "./shared";
import dynamic from "next/dynamic";

// Chargés à la demande : ni le code ni ses bibliothèques ne pèsent sur l'affichage de la page.
const ApiHistory = dynamic(() => import("./ApiHistory").then((m) => m.ApiHistory), { ssr: false });
const ApiDangerZone = dynamic(() => import("./ApiDangerZone").then((m) => m.ApiDangerZone), { ssr: false });
const DiscussionsTab = dynamic(() => import("./CommunityTabs").then((m) => m.DiscussionsTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const ReviewsTab = dynamic(() => import("./CommunityTabs").then((m) => m.ReviewsTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const ChangelogTab = dynamic(() => import("./DocsTabs").then((m) => m.ChangelogTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const DocsTab = dynamic(() => import("./DocsTabs").then((m) => m.DocsTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });
const PricingTab = dynamic(() => import("./DocsTabs").then((m) => m.PricingTab), { loading: () => <Skeleton className="h-64 rounded-xl" /> });

type Tab = "overview" | "docs" | "pricing" | "reviews" | "discussions" | "changelog";
const HASHES: Record<Tab, string> = {
    overview: "#apercu", docs: "#documentation", pricing: "#tarifs", reviews: "#avis", discussions: "#discussions", changelog: "#versions",
};
/** `#changelog` : lien des notifications envoyées avant le 2 janvier 2027. */
const tabFromHash = (): Tab =>
    window.location.hash === "#changelog" ? "changelog" : (Object.entries(HASHES).find(([, hash]) => hash === window.location.hash)?.[0] as Tab | undefined) ?? "overview";

/** Fiche d'une API (/apis/[slug]) : en-tête, aperçu, documentation, tarifs, avis, discussions, versions. */
export function ApiPage({ slug }: { slug: string }) {
    const queryClient = useQueryClient();
    const query = useQuery(apiQuery(slug));
    const api = query.data ?? null;
    const loaded = loadStatus(query);
    const status = loaded === "not-found" ? "missing" : loaded;
    const error = query.error ? getErrorMessage(query.error) : null;
    const setApi = (next: Api | ((current: Api | null) => Api | null)) =>
        queryClient.setQueryData<Api>(apiKeys.detail(slug), (current) =>
            (typeof next === "function" ? next(current ?? null) : next) ?? undefined);
    const [tab, setTab] = useState<Tab>(() => (typeof window !== "undefined" ? tabFromHash() : "overview"));
    const [collecting, setCollecting] = useState(false);
    const [copied, setCopied] = useState<"url" | null>(null);
    const { share, copied: shared } = useShare();
    const requireLogin = useLoginGuard();

    useEffect(() => {
        const onHash = () => setTab(tabFromHash());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);

    // Après une modification (endpoint, avis, version…), relecture en arrière-plan.
    const reload = () => {
        void queryClient.invalidateQueries({ queryKey: apiKeys.detail(slug) });
        void queryClient.invalidateQueries({ queryKey: apiKeys.history(slug) });
    };
    const openTab = (next: Tab) => { setTab(next); window.history.replaceState(null, "", HASHES[next]); };
    const copy = (text: string, key: "url") => {
        void navigator.clipboard?.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 1500); });
    };

    if (status !== "ready" || !api) {
        return (
            <ApisShell active="details">
                {status === "loading" ? (
                    <Skeleton className="h-48 rounded-xl" />
                ) : status === "missing" ? (
                    <EmptyState icon={<Lock className="size-6" />} title="API introuvable">
                        Elle n&apos;existe pas, ou elle est privée ou en brouillon. <Link href="/explore" className="font-semibold text-blue-700 hover:underline">Retour au catalogue</Link>
                    </EmptyState>
                ) : (
                    <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
                )}
            </ApisShell>
        );
    }

    const st = statusMeta(api.status);
    const tabs: { id: Tab; label: string; count?: number; Icon: typeof BookOpen }[] = [
        { id: "overview", label: "Aperçu", Icon: LayoutGrid },
        { id: "docs", label: "Documentation", count: api.endpoints_count, Icon: BookOpen },
        { id: "pricing", label: "Tarifs", count: api.plans.length, Icon: Tag },
        { id: "reviews", label: "Avis", count: api.reviews_count, Icon: Star },
        { id: "discussions", label: "Discussions", count: api.discussions_count, Icon: MessageSquare },
        { id: "changelog", label: "Versions", count: api.versions.length, Icon: GitBranch },
    ];

    return (
        <ApisShell active="details">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5">
                    <Link href="/explore" className="inline-flex items-center gap-1 font-medium hover:text-blue-700">
                        <ArrowLeft className="size-3.5" aria-hidden="true" /> Explorer les API
                    </Link>
                    <span aria-hidden="true">/</span>
                    <span>{api.category_label}</span>
                    <span aria-hidden="true">/</span>
                    <span className="font-semibold text-slate-900">{api.name}</span>
                </nav>
                {api.published_at && (
                    <span className="font-mono text-[11px]">Publiée le {new Date(api.published_at).toLocaleDateString("fr-FR", { dateStyle: "long" })}</span>
                )}
            </div>

            {api.status !== "active" && (
                <p role="status" className={`mb-4 rounded-lg px-4 py-3 text-sm ${st.className}`}>
                    {api.status === "draft" ? "Brouillon : seuls les gestionnaires voient cette API. Publiez-la pour l'annoncer à la communauté." : "API archivée : elle n'évolue plus. Sa documentation, ses avis et ses discussions restent lisibles."}
                </p>
            )}

            <section className="surface p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-4">
                        <ApiMonogram name={api.name} tone={api.tone} size="lg" />
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                                <span className="font-mono font-bold text-blue-700">{api.protocol_label}</span>
                                <span aria-hidden="true">·</span>
                                <span>{api.category_label}</span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                    {api.visibility === "public" ? <Globe className="size-3.5 text-slate-400" aria-hidden="true" /> : <Lock className="size-3.5 text-amber-600" aria-hidden="true" />}
                                    {api.visibility_label}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className={`font-semibold ${pricingClass(api.pricing)}`}>{api.pricing_label}</span>
                                <span aria-hidden="true">·</span>
                                <button type="button" onClick={() => openTab("reviews")} className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums hover:text-blue-700">
                                    <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                    {formatRating(api.rating)}
                                    <span className="font-normal text-slate-500">({plural(api.reviews_count, "avis", "avis")})</span>
                                </button>
                            </div>
                            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900">{api.name}</h1>
                            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{api.tagline}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                                <span>
                                    {api.publisher.kind === "organization" ? "Organisation" : "Publiée par"} :{" "}
                                    <Link href={api.publisher.url} className="font-semibold text-slate-800 hover:text-blue-700">{api.publisher.name}</Link>{" "}
                                    <span>(@{api.publisher.handle})</span>
                                </span>
                                <span>Version : <span className="font-mono font-semibold text-slate-800">{api.version}</span></span>
                                <span className="inline-flex items-center gap-1"><Heart className="size-3.5" aria-hidden="true" />{plural(api.favorites_count, "favori")}</span>
                                {api.projects_count > 0 && (
                                    <span className="inline-flex items-center gap-1"><FolderGit2 className="size-3.5" aria-hidden="true" />{plural(api.projects_count, "projet")}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <FavoriteButton wide api={api} onChange={(next) => setApi({ ...api, ...next })} />
                        <CollectionButton wide name={api.name} onClick={() => { if (!requireLogin()) setCollecting(true); }} />
                        <button type="button" onClick={() => void share({ url: `/apis/${api.slug}`, title: `${api.name} · API`, text: excerpt(api.tagline || api.description, 120) || undefined })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            {shared ? <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> : <Share2 className="size-3.5" aria-hidden="true" />}
                            {shared ? "Lien copié" : "Partager"}
                        </button>
                        {api.status !== "archived" && (
                            <Link href={`/explore/playground?api=${api.slug}`}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100">
                                <FlaskConical className="size-3.5" aria-hidden="true" /> Tester
                            </Link>
                        )}
                        {!api.can_manage && <SafetyMenu target={{ type: "api", id: api.id }} className="touch-target rounded-lg border border-slate-200 bg-white p-2 text-slate-600" />}
                        {canEdit(api) && (
                            <Link href={`/explore/publish?edit=${api.slug}`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                            </Link>
                        )}
                    </div>
                </div>

                <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4">
                    <div className="flex min-w-0 items-center gap-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                        <span className="shrink-0 font-semibold text-slate-500">URL de base</span>
                        <code className="truncate font-mono text-slate-900">{api.base_url}</code>
                        <button type="button" onClick={() => copy(api.base_url, "url")} aria-label="Copier l'URL de base"
                            className="touch-target ml-auto shrink-0 rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900">
                            {copied === "url" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                        </button>
                    </div>
                    {api.address_changed_at && (
                        <p className="-mt-2 text-xs text-slate-500">Adresse changée le {new Date(api.address_changed_at).toLocaleDateString("fr-FR", { dateStyle: "long" })}.</p>
                    )}
                    <Tabs value={tab} onValueChange={(v) => openTab(v as Tab)} className="min-w-0">
                        <TabsList variant="primary" aria-label="Sections de l'API" className="overflow-x-auto text-sm">
                            {tabs.map(({ id, label, count, Icon }) => (
                                <TabsTrigger key={id} value={id}>
                                    <Icon className="size-4" aria-hidden="true" />
                                    {label}
                                    {count !== undefined && count > 0 && (
                                        <span className={`rounded-full px-1.5 text-[11px] tabular-nums ${tab === id ? "bg-white/20" : "bg-slate-100 text-slate-500"}`}>{count}</span>
                                    )}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </section>

            <div className="mt-6" role="tabpanel" aria-label={tabs.find((t) => t.id === tab)?.label}>
                {tab === "overview" && <CommunityPreview api={api} openTab={openTab} />}
                {tab === "overview" && api.can_manage && (
                    <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
                        <ApiHistory slug={api.slug} />
                        <ApiDangerZone api={api} onChanged={() => void queryClient.invalidateQueries({ queryKey: apiKeys.all })} />
                    </div>
                )}
                {tab === "docs" && <DocsTab api={api} onChanged={reload} />}
                {tab === "pricing" && <PricingTab api={api} onChanged={reload} />}
                {tab === "reviews" && <ReviewsTab api={api} onChanged={reload} />}
                {tab === "discussions" && <DiscussionsTab api={api} onChanged={reload} />}
                {tab === "changelog" && <ChangelogTab api={api} onChanged={reload} />}
            </div>

            {collecting && (
                <CollectionPicker api={api} open onClose={() => setCollecting(false)}
                    onChanged={(ids) => setApi((a) => (a ? { ...a, collection_ids: ids } : a))} />
            )}
        </ApisShell>
    );
}
