"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { AlertCircle, Bookmark, Building2, Briefcase, Plus, RotateCcw, Search, SlidersHorizontal } from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { PageHeaderCard } from "@/components/shared/Card";
import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";

import { CONTRACT_TYPES, DOMAINS, EXPERIENCE_LEVELS, WORK_MODES, WORKING_TIMES } from "../constants";
import { useDebounced, useToggleSave } from "../hooks";
import { jobsQuery, publishableOrganizationsQuery } from "../queries";
import type { JobFilters } from "../types";
import { JobCard } from "./JobCard";

type Scope = "all" | "saved" | "mine";

const EMPTY: JobFilters = {
    search: "", contract_type: "", domain: "", work_mode: "", working_time: "", experience_level: "",
    location: "", skill: "", sort: "recent",
};

const field = "mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none";

/** Offres d'emploi (/opportunites/emplois) : recherche, filtres, enregistrées, offres de mes organisations. */
export function JobsExplore() {
    const params = useSearchParams();
    const { status } = useSession();
    const authenticated = status === "authenticated";
    const [scope, setScope] = useState<Scope>(() => (params.get("vue") === "enregistrees" ? "saved"
        : params.get("vue") === "mes-offres" ? "mine" : "all"));
    const [filters, setFilters] = useState<JobFilters>(() => ({
        ...EMPTY, organization: params.get("organization") ?? "", technology: params.get("technology") ?? "",
    }));
    const { toggle, error: saveError } = useToggleSave();

    const search = useDebounced(filters.search ?? "");
    const location = useDebounced(filters.location ?? "");
    const skill = useDebounced(filters.skill ?? "");
    const list = useInfiniteQuery(jobsQuery({
        ...filters, search, location, skill, saved: scope === "saved", mine: scope === "mine",
    }));
    const organizations = useQuery({ ...publishableOrganizationsQuery(), enabled: authenticated }).data ?? [];

    const jobs = list.data?.pages.flatMap((page) => page.results) ?? [];
    const total = list.data?.pages[0]?.count ?? 0;
    const loading = list.isLoading || list.isPlaceholderData;
    const error = list.error ? getErrorMessage(list.error) : saveError;
    const update = (patch: Partial<JobFilters>) => setFilters((f) => ({ ...f, ...patch }));
    const reset = () => setFilters(EMPTY);
    const active = Object.entries(filters).some(([key, value]) => key !== "sort" && Boolean(value));

    const tabs: { id: Scope; label: string; icon: typeof Briefcase; show: boolean }[] = [
        { id: "all", label: "Toutes les offres", icon: Briefcase, show: true },
        { id: "saved", label: "Enregistrées", icon: Bookmark, show: authenticated },
        { id: "mine", label: "Offres de mes organisations", icon: Building2, show: organizations.length > 0 },
    ];

    return (
        <OpportunitiesShell activeSection="jobs">
            <div className="space-y-5">
                <PageHeaderCard eyebrow="Marché de l’emploi & Recrutement" title="Offres d’emploi"
                    description="Postes techniques et métiers publiés par les organisations de la communauté : CDI, CDD, stages, alternances, freelances et consultants."
                    actions={
                        <Link href="/opportunites/emplois/nouvelle"
                            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            <Plus className="size-3.5" aria-hidden="true" /> Publier une offre
                        </Link>
                    }>
                    {tabs.filter((t) => t.show).length > 1 && (
                        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Offres affichées">
                            {tabs.filter((t) => t.show).map((tab) => (
                                <button key={tab.id} type="button" role="tab" aria-selected={scope === tab.id}
                                    onClick={() => setScope(tab.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${scope === tab.id
                                        ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                    <tab.icon className="size-3.5" aria-hidden="true" /> {tab.label}
                                </button>
                            ))}
                        </div>
                    )}
                </PageHeaderCard>

                {/* Recherche et filtres */}
                <section className="surface p-5">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input type="search" value={filters.search} onChange={(e) => update({ search: e.target.value })}
                                placeholder="Rechercher un intitulé de poste, une organisation ou une compétence…"
                                aria-label="Rechercher une offre d’emploi"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <select aria-label="Trier les offres" value={filters.sort}
                                onChange={(e) => update({ sort: e.target.value as JobFilters["sort"] })}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none">
                                <option value="recent">Tri : Plus récentes</option>
                                {authenticated && <option value="relevance">Tri : Mes compétences d’abord</option>}
                            </select>
                            <button type="button" onClick={reset} disabled={!active}
                                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50">
                                <RotateCcw className="size-3.5" aria-hidden="true" /> Réinitialiser
                            </button>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Type de contrat">
                        {[{ value: "" as const, label: "Tous contrats" }, ...CONTRACT_TYPES].map((ct) => (
                            <button key={ct.value || "all"} type="button" aria-pressed={filters.contract_type === ct.value}
                                onClick={() => update({ contract_type: ct.value })}
                                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${filters.contract_type === ct.value
                                    ? (ct.value ? "bg-blue-700 text-white" : "bg-slate-900 text-white")
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                                {ct.label}
                            </button>
                        ))}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-6">
                        <label className="block text-[11px] font-medium text-slate-500">Domaine
                            <select value={filters.domain} onChange={(e) => update({ domain: e.target.value as JobFilters["domain"] })} className={field}>
                                <option value="">Tous domaines</option>
                                {DOMAINS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                            </select>
                        </label>
                        <label className="block text-[11px] font-medium text-slate-500">Compétence
                            <input type="text" value={filters.skill} onChange={(e) => update({ skill: e.target.value })}
                                placeholder="Ex : TypeScript, Paie, Figma" className={field} />
                        </label>
                        <label className="block text-[11px] font-medium text-slate-500">Expérience
                            <select value={filters.experience_level} onChange={(e) => update({ experience_level: e.target.value as JobFilters["experience_level"] })} className={field}>
                                <option value="">Tous niveaux</option>
                                {EXPERIENCE_LEVELS.filter((l) => l.value !== "any").map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                            </select>
                        </label>
                        <label className="block text-[11px] font-medium text-slate-500">Localisation
                            <input type="text" value={filters.location} onChange={(e) => update({ location: e.target.value })}
                                placeholder="Ex : Kinshasa, Douala…" className={field} />
                        </label>
                        <label className="block text-[11px] font-medium text-slate-500">Mode de travail
                            <select value={filters.work_mode} onChange={(e) => update({ work_mode: e.target.value as JobFilters["work_mode"] })} className={field}>
                                <option value="">Tous modes</option>
                                {WORK_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>
                        </label>
                        <label className="block text-[11px] font-medium text-slate-500">Temps de travail
                            <select value={filters.working_time} onChange={(e) => update({ working_time: e.target.value as JobFilters["working_time"] })} className={field}>
                                <option value="">Indifférent</option>
                                {WORKING_TIMES.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                            </select>
                        </label>
                    </div>
                </section>

                <div className="flex items-center justify-between px-1 text-xs text-slate-500" aria-live="polite">
                    <p className="inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">{total}</span>
                        {" "}offre{total > 1 ? "s" : ""} {scope === "saved" ? `enregistrée${total > 1 ? "s" : ""}` : `trouvée${total > 1 ? "s" : ""}`}
                    </p>
                    {jobs.length > 0 && <p className="font-mono text-[11px] tabular-nums">Affichées : {jobs.length} / {total}</p>}
                </div>

                {error && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="size-4 shrink-0" /> {error}
                    </div>
                )}

                {list.isLoading ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-64 skeleton rounded-xl" />)}
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="surface p-10 text-center">
                        <p className="font-display text-base font-bold text-slate-900">
                            {scope === "saved" ? "Aucune offre enregistrée"
                                : scope === "mine" ? "Vos organisations n’ont encore publié aucune offre"
                                : active ? "Aucune offre ne correspond à ces critères" : "Aucune offre ouverte pour le moment"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {scope === "saved" ? "Utilisez le signet d’une offre pour la retrouver ici."
                                : active ? "Modifiez un filtre ou réinitialisez votre recherche." : "Revenez bientôt, ou publiez la première offre de votre organisation."}
                        </p>
                        {active ? (
                            <button type="button" onClick={reset} className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                Réinitialiser les filtres
                            </button>
                        ) : scope !== "saved" && (
                            <Link href="/opportunites/emplois/nouvelle" className="mt-4 inline-flex rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                Publier une offre
                            </Link>
                        )}
                    </div>
                ) : (
                    <>
                        <div className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
                            {jobs.map((job) => <JobCard key={job.id} job={job} onToggleSave={toggle} />)}
                        </div>
                        {list.hasNextPage && (
                            <div className="flex justify-center pt-2">
                                <button type="button" onClick={() => void list.fetchNextPage()} disabled={list.isFetchingNextPage}
                                    className="surface rounded-xl px-5 py-2.5 text-xs font-semibold text-slate-800 hover:text-blue-700 disabled:opacity-60">
                                    {list.isFetchingNextPage ? "Chargement…" : `Afficher plus d’offres (${total - jobs.length} restante${total - jobs.length > 1 ? "s" : ""})`}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </OpportunitiesShell>
    );
}
